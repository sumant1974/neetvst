import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { redisKeys } from "@/lib/redis-keys";
import { tokenValidation } from "../../../../../../services/token-validation-service";
import { questionList } from "@/misc/questionList";

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tokenData = await tokenValidation.validateToken(token);
    
    if (!tokenData?.isValid || !tokenData.payload?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const id = tokenData.payload.id as string;
    
    // Get NEET student data (created during login)
    const studentData = await redis.get(redisKeys.userData(id));

    if (!studentData) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    let parsedUser;
    try {
      parsedUser = JSON.parse(studentData);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json({ message: "Invalid user data format" }, { status: 500 });
    }
    
    // Return user data in expected format for NEET
    return NextResponse.json({ 
      success: true, 
      user: {
        uid: parsedUser.uid || id,
        email: parsedUser.email,
        name: parsedUser.name,
        fullName: parsedUser.name,
        regNo: parsedUser.email, // Use email as registration number for NEET
        district: parsedUser.district,
        schoolCollege: parsedUser.schoolCollege,
        contactNo: parsedUser.contactNo,
        type: parsedUser.type || 'neet',
        completedTests: parsedUser.completedTests || []
      }, 
      questionList 
    });
  } catch (err) {
    console.error("::portal/api/v1/me::", err);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}