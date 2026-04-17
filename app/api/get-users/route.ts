import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(){
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('users')
        .select('*')

    if (error) {
        console.error("Get users error:", error);
        throw new Error("Failed to fetch users");
    }

    return NextResponse.json({ data : data, status : 200 });
}