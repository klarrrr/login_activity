import { NextApiRequest, NextApiResponse } from "next";
import { NextRequest ,NextResponse } from "next/server";

export async function POST(
    req:Request, 
) {
    const { email, otp } = (await req.json()) as { email? : string, otp? : string};
    if (!email || !otp) {
      return NextResponse.json(
        {error: "Email and OTP are required", status : 400},
        {status: 400}
      )
    }
  
    global.otpStore = global.otpStore || {};
    const record = global.otpStore[email];
  
    if (!record) {
      return NextResponse.json(
        {error: "No OTP found for this email", status : 400},
        {status: 400}
      )
    }
  
    if (Date.now() > record.expiresAt) {
      delete global.otpStore[email];
      return NextResponse.json(
        {error: "OTP expired", status : 400},
        {status: 400}
    )
    }
  
    if (record.code !== otp) {
      return NextResponse.json(
        {error: "Invalid OTP", status : 400},
        {status: 400}
      )
    }
  
    // OTP is valid
    delete global.otpStore[email];
    return NextResponse.json(
        {message: "OTP verified successfully", status : 200},
        {status: 200}
    )
  }
  