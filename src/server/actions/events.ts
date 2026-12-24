"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";

export type EventActionResult = { ok: boolean; message: string; status?: string; ticket?: string };

export async function registerForEvent(eventId: string, slug: string): Promise<EventActionResult> {
  if (!z.string().uuid().safeParse(eventId).success) return { ok: false, message: "Unknown event" };
  const viewer = await getViewer();
  if (!viewer) return { ok: false, message: "Log in or register to book your place." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("register_for_event", { _event_id: eventId });
  if (error) return { ok: false, message: error.message };
  const row = data?.[0];
  revalidatePath(`/events/${slug}`);
  return {
    ok: true, status: row?.status, ticket: row?.ticket_code,
    message: row?.status === "waitlisted" ? "The event is full, so you're on the waitlist. We'll tell you if a place opens." : "You're registered. Your QR ticket is in your dashboard.",
  };
}

export async function cancelEventRegistration(eventId: string, slug: string): Promise<EventActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_event_registration", { _event_id: eventId });
  if (error) return { ok: false, message: error.message };
  revalidatePath(`/events/${slug}`);
  revalidatePath("/dashboard/individual/events");
  return { ok: true, message: "Your registration is cancelled." };
}
