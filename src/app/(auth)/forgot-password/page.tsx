import { ForgotForm } from "@/components/registration/password-forms";
export const metadata = { title: "Reset your password", robots: { index: false, follow: true } };
export default function Page() {
  return (<div className="space-y-6"><div><h1 className="text-3xl font-semibold tracking-tight text-primary">Reset your password</h1><p className="mt-2 text-muted-foreground">We'll email you a link to choose a new one.</p></div><ForgotForm /></div>);
}
