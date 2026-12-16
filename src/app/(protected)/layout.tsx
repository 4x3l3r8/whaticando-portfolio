import { getServerAuthSession } from "@/server/auth";
import { AuthLayout } from "./AuthLayout";
import { Navigate } from "../_components/shared";
import { env } from "@/env";
import { redirect } from "next/navigation";

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerAuthSession();

  const adminEmails = env.ADMIN_EMAIL.split(",").map(email => email.trim());

  if (!session) return <Navigate to={"auth/signin"} />;

  if (session.user.email && !adminEmails.includes(session.user.email)) redirect("/");

  return <AuthLayout session={session}>{children}</AuthLayout>;
}
