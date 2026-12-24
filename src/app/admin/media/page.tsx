import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { DataTable, td } from "@/components/admin/table";
import { ActionForm, ConfirmButton } from "@/components/admin/forms";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { addMedia, setMediaPublic } from "@/server/actions/admin";
import { humanize } from "@/lib/utils";

const COLS = ["ygic_highlights", "past_events", "programme", "awards", "press", "participant_journeys", "logos", "brochures"];

export default async function AdminMedia() {
  await requireStaff("media.manage");
  const { data } = await (await createClient()).from("media_assets").select("*").order("created_at", { ascending: false });
  return (
    <>
      <PageTitle title="Media library" description="Real OneGrasp, YGIC and Torchbearer media only. Publish an item once usage permission and consent are confirmed." />
      <Card className="mb-6"><CardHeader title="Add media" /><CardBody>
        <ActionForm action={addMedia} submit="Add to library" className="grid gap-3 md:grid-cols-3">
          <Field id="title" label="Title" required><Input id="title" name="title" /></Field>
          <Field id="collection" label="Collection" required><Select id="collection" name="collection">{COLS.map((c) => <option key={c} value={c}>{humanize(c)}</option>)}</Select></Field>
          <Field id="media_type" label="Type" required><Select id="media_type" name="media_type"><option value="image">Image</option><option value="video">Video</option><option value="press">Press clipping</option><option value="document">Document</option></Select></Field>
          <Field id="file" label="Upload file" hint="PNG, JPG, WebP, MP4 or PDF, up to 50 MB"><input id="file" name="file" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,application/pdf" className="text-sm" /></Field>
          <Field id="url" label="…or link" hint="e.g. a YouTube or hosted file link"><Input id="url" name="url" placeholder="https://" /></Field>
          <Field id="alt_text" label="Alt text" required hint="Describe the picture for screen readers"><Input id="alt_text" name="alt_text" /></Field>
          <Field id="caption" label="Caption" className="md:col-span-2"><Textarea id="caption" name="caption" rows={2} /></Field>
          <Field id="location" label="Location"><Input id="location" name="location" /></Field>
          <Field id="taken_on" label="Date"><Input id="taken_on" name="taken_on" type="date" /></Field>
          <Field id="owner_credit" label="Photographer or owner"><Input id="owner_credit" name="owner_credit" /></Field>
          <Field id="usage_permission" label="Usage permission" required><Select id="usage_permission" name="usage_permission"><option value="pending">Pending</option><option value="granted">Granted</option><option value="restricted">Restricted</option></Select></Field>
          <Field id="consent_note" label="Consent notes" hint="Who consented and how; minors need guardian media consent" className="md:col-span-3"><Input id="consent_note" name="consent_note" /></Field>
        </ActionForm>
      </CardBody></Card>
      <DataTable caption="Media" head={["Preview", "Title", "Collection", "Rights", "Public"]} empty={!data?.length}>
        {(data ?? []).map((m) => (
          <tr key={m.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <td className={td}>{m.media_type === "image" ? <img src={m.thumbnail_url ?? m.url} alt={m.alt_text} className="h-14 w-20 rounded object-cover" /> : <span className="text-xs">{m.media_type}</span>}</td>
            <td className={td}><p className="font-semibold">{m.title}</p><p className="text-xs text-muted-foreground">{m.caption}</p></td>
            <td className={td}>{humanize(m.collection)}</td>
            <td className={td}><StatusBadge status={m.usage_permission === "granted" ? "granted" : "pending"} label={humanize(m.usage_permission)} /><p className="text-xs text-muted-foreground">{m.consent_note}</p></td>
            <td className={td}>{m.is_public ? <ConfirmButton label="Unpublish" confirm="Hide from website?" onConfirm={setMediaPublic.bind(null, m.id, false)} /> : <ConfirmButton label="Publish" confirm="Rights and consent confirmed?" onConfirm={setMediaPublic.bind(null, m.id, true)} variant="primary" />}</td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}
