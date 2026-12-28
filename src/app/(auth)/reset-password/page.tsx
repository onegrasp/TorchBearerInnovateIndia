import { ResetForm } from "@/components/registration/password-forms";
export const metadata = { title: "Choose a new password", robots: { index: false, follow: true } };
export default function Page() {
  return (<div className="space-y-6"><h1 className="text-3xl font-semibold tracking-tight text-primary">Choose a new password</h1><ResetForm /></div>);
}
