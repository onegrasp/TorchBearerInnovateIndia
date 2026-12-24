import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody } from "@/components/ui/card";
import { EventForm } from "@/components/admin/event-form";
import { requireStaff } from "@/lib/auth";
import { saveEvent } from "@/server/actions/admin";

export default async function NewEvent() {
  await requireStaff("events.manage");
  return (<><PageTitle title="New event" /><Card><CardBody><EventForm action={saveEvent.bind(null, null)} /></CardBody></Card></>);
}
