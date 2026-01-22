import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { redisKeys } from "@/lib/redis-keys";
import { tokenValidation } from "../../../../../services/token-validation-service";
import { questionList } from "@/misc/questionList";

export async function GET(request: NextRequest) {
  try {
    const cookies = request.headers.get("cookie");
    
    if (!cookies) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const token = cookies
      .split(";")
      .find((cookie) => cookie.trim().startsWith("auth-token="))
      ?.split("=")[1];

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const tokenData = await tokenValidation.validateToken(token);
    if (!tokenData?.isValid || !tokenData.payload?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const id = tokenData.payload.id as string;
    
    // Get student data (created during login)
    const studentData = await redis.get(redisKeys.userData(id));

    if (!studentData) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const parsedUser = JSON.parse(studentData);
    
    // Return user data in expected format
    return NextResponse.json({ 
      success: true, 
      user: {
        email: parsedUser.email,
        fullName: parsedUser.name,
        district: parsedUser.district,
        schoolCollege: parsedUser.schoolCollege,
        type: parsedUser.type,
        completedTests: parsedUser.completedTests || []
      }, 
      questionList 
    });
  } catch (err) {
    console.error("::api/me::", err);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
