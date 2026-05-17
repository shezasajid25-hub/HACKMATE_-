import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OrganizationSignupForm from "./organization-signup-form";

export default async function OrganizationSignupPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase?.auth?.getUser();

  if (user) {
    redirect("/organizations/dashboard");
  }

  return <OrganizationSignupForm />;
}
