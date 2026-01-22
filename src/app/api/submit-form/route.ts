import { NextRequest, NextResponse } from 'next/server'
import { redis } from '@/lib/redis'
import { redisKeys } from '@/lib/redis-keys'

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Extract form data
    const {
      firstName,
      lastName,
      fatherName,
      gender,
      contactNo,
      whatsappNo,
      fatherContact,
      fatherWhatsapp,
      email,
      parentEmail,
      schoolCollege,
      district,
      knowAbout,
      teacherName,
      teacherContact,
      consent,
      turnstileToken,
    } = body

    // Validate required fields
    if (!firstName || !lastName || !fatherName || !gender || !contactNo || 
        !whatsappNo || !fatherContact || !fatherWhatsapp || !email || 
        !parentEmail || !schoolCollege || !district || !knowAbout || !consent) {
      return NextResponse.json(
        { message: 'All required fields must be filled' },
        { status: 400 }
      )
    }

    // Verify Turnstile token
    if (!turnstileToken) {
      return NextResponse.json(
        { message: 'Security verification required' },
        { status: 400 }
      )
    }

    const isTurnstileValid = await verifyTurnstile(turnstileToken)
    if (!isTurnstileValid) {
      return NextResponse.json(
        { message: 'Security verification failed' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email) || !emailRegex.test(parentEmail)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate phone numbers (10 digits)
    const phoneRegex = /^\d{10}$/
    if (!phoneRegex.test(contactNo) || !phoneRegex.test(whatsappNo) || 
        !phoneRegex.test(fatherContact) || !phoneRegex.test(fatherWhatsapp)) {
      return NextResponse.json(
        { message: 'Phone numbers must be 10 digits' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingRegistration = await redis.get(redisKeys.registrationLookup(email))
    if (existingRegistration) {
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 409 }
      )
    }

    // Create registration data
    const registrationData = {
      firstName,
      lastName,
      fatherName,
      gender,
      contactNo,
      whatsappNo,
      fatherContact,
      fatherWhatsapp,
      email,
      parentEmail,
      schoolCollege,
      district,
      knowAbout,
      teacherName: teacherName || null,
      teacherContact: teacherContact || null,
      consent,
      registeredAt: new Date().toISOString(),
      ipAddress: request.headers.get('x-forwarded-for') || 
                 request.headers.get('x-real-ip') || 
                 'unknown'
    }

    // Generate Redis key with new format: registration:neet:email:${Date.now()}:${Math.random()}
    const redisKey = redisKeys.registrationData(Date.now(), Math.random())
    
    // Store in Redis
    await redis.set(redisKey, JSON.stringify(registrationData))
    
    // Also store a lookup by email for duplicate checking
    await redis.set(redisKeys.registrationLookup(email), redisKey)

    console.log(`✅ Registration successful for ${email} with key: ${redisKey}`)

    return NextResponse.json(
      { 
        message: 'Registration successful',
        registrationId: redisKey
      },
      { status: 200 }
    )

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}