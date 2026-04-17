import crypto from "crypto";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const emailSchema = z.string().email("Valid email is required");

type OtpEntry = {
    code: string;
    expiresAt: number;
};

// For dev only - TODO: Replace with Redis or Supabase table later
declare global {
    // eslint-disable-next-line no-var
    var otpStore: Record<string, OtpEntry> | undefined;
}

function generateAlphanumericOTP(length = 10): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=";
    const bytes = crypto.randomBytes(length);
    let otp = "";
    for (let i = 0; i < length; i++) {
        otp += chars[bytes[i] % chars.length];
    }
    return otp;
}

// Check if user exists ( by email only )
async function doesUserExist(email: string): Promise<boolean> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("users")
        .select("id")
        .eq("email", email)
        .limit(1);

    if (error) {
        console.error("Database error:", error);
        return false;
    }

    return data.length > 0;
}

// Check if the credentials are correct ( email + password )
async function isValidCredentials(email: string, password: string): Promise<boolean> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("users")
        .select("id")
        .eq("email", email)
        .eq("password", password) // TODO: hash in prod (???)
        .limit(1);

    if (error) {
        console.error("Credential check error:", error);
        return false;
    }

    return data.length > 0;
}

async function getLoginAttempts(email: string): Promise<number> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("users")
        .select("login_attempts")
        .eq("email", email)
        .single();

    if (error) {
        console.error("Error fetching login attempts:", error);
        return 4; // fallback
    }

    return data?.login_attempts ?? 4;
}

async function decrementLoginAttempt(email: string): Promise<number> {
    const supabase = await createClient();

    const current = await getLoginAttempts(email);
    const newCount = Math.max(0, current - 1);

    await supabase
        .from("users")
        .update({ login_attempts: newCount })
        .eq("email", email);

    return newCount;
}

async function resetLoginAttempts(email: string): Promise<void> {
    const supabase = await createClient();
    await supabase
        .from("users")
        .update({ login_attempts: 4 })
        .eq("email", email);
}

export async function POST(req: Request) {
    try {
        const { email, Upass } = await req.json();

        if (!email || !Upass) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        const validatedEmail = emailSchema.parse(email);

        // Check if user exists at all
        const userExists = await doesUserExist(validatedEmail);

        if (!userExists) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        // Check login attempts (only for existing users)
        let remainingAttempts = await getLoginAttempts(validatedEmail);

        if (remainingAttempts <= 0) {
            return NextResponse.json(
                { error: "Too many failed attempts. Contact an admin to reset your account." },
                { status: 429 }
            );
        }

        // Validate password
        const credentialsValid = await isValidCredentials(validatedEmail, Upass);

        if (!credentialsValid) {
            // if Wrong password BUT user exists THEN decrement attempts
            remainingAttempts = await decrementLoginAttempt(validatedEmail);

            return NextResponse.json(
                {
                    error: `Invalid credentials. You have ${remainingAttempts} attempt(s) left.`,
                },
                { status: 401 }
            );
        }

        // === Success Correct email and password ===

        // Reset attempts on successful login
        await resetLoginAttempts(validatedEmail);

        // Generate OTP
        const otp = generateAlphanumericOTP(10);
        const expiresAt = Date.now() + 5 * 60 * 1000;

        if (!global.otpStore) global.otpStore = {};
        global.otpStore[validatedEmail] = { code: otp, expiresAt };

        // Send OTP Email
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_SMTP,
                pass: process.env.GMAIL_APP_PASS,
            },
        });

        // Send Mail 
        await transporter.sendMail({
            from: "Login Activity <no-reply@yourdomain.com>",
            to: validatedEmail,
            subject: "Your Login OTP Code",
            text: `Your OTP is ${otp}. It expires in 5 minutes.`,
            html: `
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4;padding:20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #171717;font-family:Arial,Helvetica,sans-serif;">
                <tr>
                  <td style="background-color:#171717;color:#ffffff;text-align:center;padding:20px;">
                    <h1 style="margin:0;font-size:28px;letter-spacing:1px;">TEMPORARY OTP</h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding:32px;text-align:center;">
                    <p style="font-size:18px;margin:0 0 16px 0;">Your One-Time Password is:</p>
                    <div style="display:inline-block;padding:16px 24px;border:2px dashed #171717;border-radius:12px;margin-bottom:16px;">
                      <span style="font-size:36px;font-weight:bold;letter-spacing:6px;">${otp}</span>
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

        console.log(`OTP sent successfully to ${validatedEmail}`);

        return NextResponse.json(
            { message: "OTP sent successfully" },
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
        }

        console.error("OTP endpoint error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}