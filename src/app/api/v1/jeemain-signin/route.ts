import { NextRequest, NextResponse } from 'next/server';
import { JWTPayload, SignJWT, importJWK } from 'jose';
import { randomUUID } from 'crypto';
import { redis } from '@/lib/redis';
import { redisKeys } from '@/lib/redis-keys';

interface RequestBody {
  email: string;
  turnstileToken: string;
}

// Turnstile verification function
async function verifyTurnstile(token: string): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY
  if (!secretKey) {
    console.error('TURNSTILE_SECRET_KEY not found in environment variables')
    return false
  }

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    })

    const result = await response.json()
    return result.success === true
  } catch (error) {
    console.error('Turnstile verification error:', error)
    return false
  }
}

const sanitizeEmail = (email: string) => {
  return email
    .trim()
    .toLowerCase()
    .replace(/['";\\]/g, '')
    .replace(/--/g, '');
};

const isValidEmail = (email: string) => {
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  return emailRegex.test(email);
};

const generateJWT = async (payload: JWTPayload) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Missing JWT_SECRET');

  const jwk = await importJWK({ k: secret, alg: 'HS256', kty: 'oct' });

  return new SignJWT({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    jti: randomUUID(),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('3h')
    .sign(jwk);
};

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json();
    const { email, turnstileToken } = body;

    // Validate required fields
    if (!email || typeof email !== 'string' || !turnstileToken || typeof turnstileToken !== 'string') {
      return NextResponse.json(
        { message: 'Email and security verification are required' },
        { status: 400 },
      );
    }

    const sanitizedEmail = sanitizeEmail(email);

    if (!isValidEmail(sanitizedEmail)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 },
      );
    }

    // Verify Turnstile token
    const isTurnstileValid = await verifyTurnstile(turnstileToken);
    if (!isTurnstileValid) {
      return NextResponse.json(
        { message: 'Security verification failed' },
        { status: 400 }
      );
    }

    // Check if email exists in NEET registration
    const registrationKey = await redis.get(redisKeys.registrationLookup(sanitizedEmail));
    
    if (registrationKey) {
      // User found in registration, get registration data
      const registrationData = await redis.get(registrationKey);
      
      if (!registrationData) {
        // Clean up orphaned lookup key
        await redis.del(redisKeys.registrationLookup(sanitizedEmail));
        
        // Treat as user not found and redirect to registration
        return NextResponse.json(
          { 
            message: 'Registration data corrupted, please register again',
            email: sanitizedEmail
          },
          { status: 201 }
        );
      }

      const userData = JSON.parse(registrationData);
      const now = new Date().toISOString();

      // Check if student record already exists
      const existingStudentData = await redis.get(redisKeys.userData(sanitizedEmail));
      
      let studentRecord;
      
      if (existingStudentData) {
        // Student exists - preserve exam history and update login info
        const existingStudent = JSON.parse(existingStudentData);
        
        studentRecord = {
          ...existingStudent,
          // Update basic info in case registration data changed
          name: `${userData.firstName} ${userData.lastName}`,
          fatherName: userData.fatherName,
          gender: userData.gender,
          contactNo: userData.contactNo,
          whatsappNo: userData.whatsappNo,
          fatherContact: userData.fatherContact,
          fatherWhatsapp: userData.fatherWhatsapp,
          parentEmail: userData.parentEmail,
          schoolCollege: userData.schoolCollege,
          district: userData.district,
          knowAbout: userData.knowAbout,
          teacherName: userData.teacherName || null,
          teacherContact: userData.teacherContact || null,
          // Ensure type is set
          type: 'neet',
          // Update login timestamp
          lastLogin: now,
          // Preserve existing exam data
          uid: existingStudent.uid || randomUUID(),
          email: sanitizedEmail,
          totalScore: existingStudent.totalScore || 0,
          isFinalSubmit: existingStudent.isFinalSubmit || false,
          score: existingStudent.score || null,
          completedTests: existingStudent.completedTests || [],
          testResults: existingStudent.testResults || {},
          // Keep original creation date
          createdAt: existingStudent.createdAt || userData.registeredAt || now,
        };
        
        console.log(`🔄 Updating existing NEET record for ${sanitizedEmail} - Preserving ${existingStudent.completedTests?.length || 0} completed tests`);
      } else {
        // First-time login - create new student record
        studentRecord = {
          uid: randomUUID(),
          email: sanitizedEmail,
          name: `${userData.firstName} ${userData.lastName}`,
          fatherName: userData.fatherName,
          gender: userData.gender,
          contactNo: userData.contactNo,
          whatsappNo: userData.whatsappNo,
          fatherContact: userData.fatherContact,
          fatherWhatsapp: userData.fatherWhatsapp,
          parentEmail: userData.parentEmail,
          schoolCollege: userData.schoolCollege,
          district: userData.district,
          knowAbout: userData.knowAbout,
          teacherName: userData.teacherName || null,
          teacherContact: userData.teacherContact || null,
          type: 'neet',
          lastLogin: now,
          totalScore: 0,
          isFinalSubmit: false,
          score: null,
          createdAt: userData.registeredAt || now,
          completedTests: []
        };
        
        console.log(`🆕 Creating new NEET record for ${sanitizedEmail} - Fresh start with empty test history`);
      }

      // Store updated student record
      await redis.set(redisKeys.userData(sanitizedEmail), JSON.stringify(studentRecord));

      // Generate JWT
      const jwt = await generateJWT({
        id: sanitizedEmail,
        type: 'neet'
      });

      const response = NextResponse.json(
        { 
          message: 'Login successful',
          user: {
            email: sanitizedEmail,
            fullName: studentRecord.name,
            district: studentRecord.district,
            schoolCollege: studentRecord.schoolCollege,
            completedTests: studentRecord.completedTests
          }
        },
        { status: 200 }
      );

      // Set auth token cookie
      response.cookies.set('auth-token', jwt, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 6 * 60 * 60, // 6 hours
      });

      // Set user session cookie
      response.cookies.set(
        'user-session',
        JSON.stringify({
          email: sanitizedEmail,
          loginDate: now,
          type: 'neet'
        }),
        {
          httpOnly: false,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: 24 * 60 * 60, // 24 hours
        },
      );

      return response;
    } else {
      // User not found, return status to redirect to registration form
      return NextResponse.json(
        { 
          message: 'User not found, redirecting to registration',
          email: sanitizedEmail
        },
        { status: 201 }
      );
    }

  } catch (error) {
    console.error('::neet-signin::', error);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 },
    );
  }
}
