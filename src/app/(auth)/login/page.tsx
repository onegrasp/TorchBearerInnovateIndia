import Link from "next/link";
import { LoginForm } from "@/components/registration/login-form";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-primary">Log in</h1>
        <p className="mt-2 text-muted-foreground">Welcome back. Your dashboard picks up where you left off.</p>
      </div>
      <LoginForm next={next} />
      <p className="text-sm text-muted-foreground">New here? <Link href="/register" className="font-semibold text-primary underline">Create a free account</Link></p>
    </div>
  );
}
