import { getServerAuthSession } from "@/server/auth";
import { AuthLayout } from "./AuthLayout";
import { Navigate } from "../_components/shared";
import { env } from "@/env";
import { redirect } from "next/navigation";

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerAuthSession();

  if (!session) return <Navigate to={"auth/signin"} />;

  if (session.user.email !== env.ADMIN_EMAIL) redirect("/");

  return <AuthLayout session={session}>{children}</AuthLayout>;
}
