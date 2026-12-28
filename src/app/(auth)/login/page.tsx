import Link from "next/link";
import { LoginForm } from "@/components/registration/login-form";

export const metadata = { title: "Log in", robots: { index: false, follow: true } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-primary">Log in</h1>
        <p className="mt-2 text-muted-foreground">Welcome back. Your dashboard picks up where you left off.</p>
      </div>
      {error === "link" && (
        <p role="status" className="rounded-md border border-border bg-surface-warm p-4 text-sm text-foreground">That link has expired or was already used. If you have already confirmed your email, log in below.</p>
      )}
      <LoginForm next={next} />
      <p className="text-sm text-muted-foreground">New here? <Link href="/register" className="font-semibold text-primary underline">Create a free account</Link></p>
    </div>
  );
}
