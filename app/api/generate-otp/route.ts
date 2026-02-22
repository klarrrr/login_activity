import crypto from "crypto";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import zod from "zod";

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

const emailSchema = zod.email()

// hardcoded email and pass

const user_email = "klarenzcobie99@gmail.com";
const user_pass = "123456789";

function generateAlphanumericOTP(length = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=';
  const bytes = crypto.randomBytes(length);
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += chars[bytes[i] % chars.length];
  }
  return otp;
}

export async function POST(req: Request) {
  const { email, Upass } = (await req.json()) as { email?: string, Upass? : string };

  // Validate email using zod package

  try{
    // Parse the email using zod's email schema
    emailSchema.parse(email);
  }catch(err){
    return NextResponse.json({ error: "Valid Email is required", status: 400 }, { status: 400 });
  }

  // Check Pass

  if (!Upass || typeof Upass !== "string") {
    return NextResponse.json({ error: "Valid Password is required", status: 400 }, { status: 400 });
  }else if (Upass !== user_pass) {
    return NextResponse.json({ error: "Your password is incorrect", status: 400 }, { status: 400 });
  }

  // check if user exists (hardcoded)
  
  if(email !== user_email){
    return NextResponse.json({ error: "User does not exist", status: 400 }, { status: 400 });
  }

  const otp = generateAlphanumericOTP(10);
  const expiresAt = Date.now() + 5 * 60 * 1000;

  if (!global.otpStore) global.otpStore = {};
  global.otpStore[email] = { code: otp, expiresAt };

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_SMTP,
        pass: process.env.GMAIL_APP_PASS,
      },
      logger: true,
      debug: true
    });

    const info = await transporter.sendMail({
      from: 'Login Activity <no-reply@example.com>',
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}. Expires in 5 minutes.`,
      html: `
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #171717;font-family:Arial,Helvetica,sans-serif;">
                
                <!-- Header -->
                <tr>
                  <td style="background-color:#171717;color:#ffffff;text-align:center;padding:20px;">
                    <h1 style="margin:0;font-size:28px;letter-spacing:1px;">TEMPORARY OTP</h1>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:32px;text-align:center;">
                    <p style="font-size:18px;margin:0 0 16px 0;">
                      Your One-Time Password is:
                    </p>

                    <!-- OTP Box -->
                    <div style="display:inline-block;padding:16px 24px;border:2px dashed #171717;border-radius:12px;margin-bottom:16px;">
                      <span style="font-size:36px;font-weight:bold;letter-spacing:6px;">
                        ${otp}
                      </span>
                    </div>

                    <p style="font-size:14px;color:#555;margin:16px 0;">
                      This OTP will expire in <strong>5 minutes</strong>.
                    </p>

                    <p style="font-size:13px;color:#999;margin-top:24px;">
                      If you did not request this code, please ignore this email.<br />
                      <strong>Do not share this OTP with anyone.</strong>
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color:#f9f9f9;text-align:center;padding:16px;font-size:12px;color:#777;">
                    © 2026 KCOM. All rights reserved.
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      `,
    });

    console.log(`OTP sent to ${email}: ${otp}, messageId: ${info.messageId}`);
    return NextResponse.json({ message: "OTP sent successfully", status : 200 }, { status: 200 });
  } catch (err) {
    console.error("Failed to send OTP:", err);
    return NextResponse.json({ error: "Failed to send OTP", status : 500 }, { status: 500 });
  }
}