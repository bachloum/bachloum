import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/supabase/server";

export default async function AdminIndex() {
  const user = await getAdminUser();
  redirect(user ? "/admin/dashboard" : "/admin/login");
}
