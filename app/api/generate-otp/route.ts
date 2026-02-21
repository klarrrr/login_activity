import crypto from "crypto";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

type OtpEntry = {
  code: string;
  expiresAt: number;
};

type OtpStore = {
  [email: string]: OtpEntry;
};

// Extend NodeJS Global type
declare global {
  // eslint-disable-next-line no-var
  var otpStore: OtpStore | undefined;
}   

export async function POST(
  req: Request
) {
  const { email } = (await req.json()) as { email?: string };

  if (!email || typeof email !== "string") {
    console.log(`type of email: ${typeof email}`);
    console.log(`email: ${email}`)
    return NextResponse.json(
      {error: "Valid Email is required"},
      {status: 400}
    )
  }

  // Generate a 6-digit OTP
  const otp: string = crypto.randomInt(100000, 999999).toString();

  // Initialize store if not exists
  if (!global.otpStore) {
    global.otpStore = {};
  }

  global.otpStore[email] = {
    code: otp,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
  };

  console.log(`OTP for ${email}: ${otp}`);

  return NextResponse.json(
    {message: "OTP sent successfully"},
    {status: 200}
  )
}