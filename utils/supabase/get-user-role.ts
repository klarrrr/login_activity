
import { createClient } from "@/utils/supabase/server";

export async function getUserRole(email: string): Promise<string> {
    const supabase = await createClient();
    console.log("EMAIL:", email);
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('email', email)
        .maybeSingle()

    console.log("GET USER ROLE DATA:  ", data)

    if (error) {
        console.error("Role check error:", error);
        throw new Error("Failed to fetch user role");
    }

    if (!data?.role) {
        console.log("ERROR:", error);
        throw new Error("User role not found");
    }

    return data.role; 
}