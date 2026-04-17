"use server";

import zod from "zod";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Email Comparison
const emailSchema = zod.email()

const has12Chars = (pass: string) => {
    return pass.length >= 12;
}

const hasCapitalLetter = (pass: string) => {
    return /[A-Z]+/.test(pass);
}

const hasSmallLetter = (pass: string) => {
    return /[a-z]+/.test(pass);
}

const hasNumChar = (pass: string) => {
    return /[0-9]+/.test(pass);
}

const hasSpecialChar = (pass: string) => {
    return /[^a-zA-Z0-9 ]+/.test(pass);
}

const registerUser = async (email : string, password : string) => {
    const supabase = await createClient();

    // Insert and Select it
    const { data, error } = await supabase
        .from('users')
        .insert({
            email : email,
            password : password
        })
        .select()
        .single()

    if (error) {
        console.log("Error :", error);
        return { error, status : 400 };
    }
    console.log("Fetched Data: ", data);
    return { data, status: 200 };
}

export async function POST(req: Request) {

    const { email, pass, rePass } = (await req.json()) as { email?: string, pass?: string, rePass?: string };
   
    // Validate Email
    try {
        emailSchema.parse(email);
    } catch (err) {
        return NextResponse.json({ error: "Valid Email is required", status: 400 }, { status: 400 });
    }

    // Validate Pass if Empty
    try {
        if (!pass) {
            return NextResponse.json({ error: "Password cannot empty", status: 400 }, { status: 400 });
        }
    } catch (err) {
        return NextResponse.json({ error: "Validate Pass if empty error", status: 400 }, { status: 400 });
    }

    // Validate Re-Pass if Empty
    try {
        if (!rePass) {
            return NextResponse.json({ error: "Please Re-enter your password", status: 400 }, { status: 400 });
        }
    } catch (err) {
        return NextResponse.json({ error: "Validate Re-Pass if Empty", status: 400 }, { status: 400 });
    }

    // Validate Pass and Repass if Same
    try {
        if (pass != rePass) {
            return NextResponse.json({ error: "Passwords are not the same", status: 400 }, { status: 400 });
        }
    } catch (err) {
        return NextResponse.json({ error: "Validate Pass and Repass if Same", status: 400 }, { status: 400 });
    }

    // Validate 12 Characters
    try {
        if (pass) {
            if (!has12Chars(pass)){
                return NextResponse.json({ error: "Password length needs to be atleast 12 characters", status: 400 }, { status: 400 });
            }
        }
        
    } catch (error) {
        return NextResponse.json({ error: "Validate 12 Characters", status: 400 }, { status: 400 });
    }

    // Validate Capital Letter
    try {
        if (pass){
            if (!hasCapitalLetter(pass)){
                return NextResponse.json({ error: "Password needs atleast 1 capital letter", status: 400 }, { status: 400 });
            }
        }
    } catch (error) {
        return NextResponse.json({ error: "Validate Capital Letter", status: 400 }, { status: 400 });
    }

    // Validate Small Letter
    try {
        if (pass){
            if (!hasSmallLetter(pass)){
                return NextResponse.json({ error: "Password needs atleast 1 small letter", status: 400 }, { status: 400 });
            }
        }
    } catch (error) {
        return NextResponse.json({ error: "Validate Small Letter", status: 400 }, { status: 400 });
    }

    // Validate NUmber
    try {
        if (pass){
            if (!hasNumChar(pass)){
                return NextResponse.json({ error: "Password needs atleast 1 number", status: 400 }, { status: 400 });
            }
        }
    } catch (error) {
        return NextResponse.json({ error: "Validate NUmber", status: 400 }, { status: 400 });
    }

    // Validate Special Character
    try {
        if (pass){
            if (!hasSpecialChar(pass)){
                return NextResponse.json({ error: "Password needs atleast 1 special character", status: 400 }, { status: 400 });
            }
        }
    } catch (error) {
        return NextResponse.json({ error: "Validate Special Character", status: 400 }, { status: 400 });
    }

    if(email && pass){
        if ((await registerUser(email, pass)).status === 200) {
            return NextResponse.json({ message: "User is successfully registered!", status: 200 }, { status: 200 });
        }
    }

    
}