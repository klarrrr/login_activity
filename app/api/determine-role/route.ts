import { getUserRole } from "@/utils/supabase/get-user-role";
import { NextResponse } from "next/server";
export async function POST(req : Request){
    const { email } = await req.json();
    const user_role = await getUserRole(email);
    console.log("DETERMINE ROLE: ", user_role);
    return NextResponse.json({ role: user_role, status : 200 });
}