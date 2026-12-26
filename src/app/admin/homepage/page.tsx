import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/field";
import { ActionForm } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Announcement } from "@/lib/data/public";
import { saveAnnouncement } from "@/server/actions/admin";

export const metadata = { title: "Homepage announcement" };

export default async function HomepageCardPage() {
  await requireStaff("content.manage");
  const { data } = await (await createClient()).from("site_settings").select("value, updated_at").eq("key", "announcement").maybeSingle();
  const a = (data?.value ?? {}) as Partial<Announcement>;
  const label = "grid gap-1.5 text-sm font-semibold text-foreground";
  return (
    <>
      <PageTitle title="Homepage announcement" description="A one-line announcement shown under the top photo on the homepage. It uses the title and the button label and account type." />
      <Card>
        <CardHeader title="Card content" description={data?.updated_at ? `Last saved ${new Date(data.updated_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}` : "Not saved yet"} />
        <CardBody>
          <ActionForm action={saveAnnouncement} submit="Save card" className="grid gap-5">
            <label className="flex items-center gap-2.5 text-sm font-semibold"><input type="checkbox" name="enabled" defaultChecked={a.enabled ?? true} className="size-4 accent-[#0a1f44]" /> Show the card on the homepage</label>
            <div className="grid gap-5 md:grid-cols-2">
              <label className={label}>Small heading<Input name="eyebrow" defaultValue={a.eyebrow ?? ""} required /></label>
              <label className={label}>Seconds before it opens<Input name="delay_seconds" type="number" min={1} max={60} defaultValue={a.delay_seconds ?? 5} required /></label>
            </div>
            <label className={label}>Title<Input name="title" defaultValue={a.title ?? ""} required /></label>
            <label className={label}>Summary<Textarea name="body" rows={3} defaultValue={a.body ?? ""} required /></label>
            <label className={label}>Highlights, one per line (up to 6)<Textarea name="highlights" rows={6} defaultValue={(a.highlights ?? []).join("\n")} required /></label>
            <div className="grid gap-5 md:grid-cols-2">
              <label className={label}>Button text<Input name="cta_label" defaultValue={a.cta_label ?? "Register your institution"} required /></label>
              <label className={label}>Button opens registration for
                <Select name="cta_audience" defaultValue={a.cta_audience ?? "institution"}>
                  <option value="institution">Institutions</option><option value="investor">Investors</option><option value="individual">Individuals</option>
                </Select>
              </label>
            </div>
          </ActionForm>
        </CardBody>
      </Card>
    </>
  );
}
