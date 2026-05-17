import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OrganizationLoginForm from "./organization-login-form";

export default async function OrganizationLoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase?.auth?.getUser();

  if (user) {
    redirect("/organizations/dashboard");
  }

  return <OrganizationLoginForm />;
}
