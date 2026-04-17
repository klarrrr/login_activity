import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

async function resetLoginAttempts(id: string): Promise<void> {
    const supabase = await createClient();

    await supabase
        .from("users")
        .update({ login_attempts: 4 })
        .eq("id", id);

  
}

export async function POST(req : Request){
    const { id } = await req.json();
    await resetLoginAttempts(id);
    return NextResponse.json({ message : "Success Reset", status : 200 });
}