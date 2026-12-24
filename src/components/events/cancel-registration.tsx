"use client";

import { useState, useTransition } from "react";
import { cancelEventRegistration } from "@/server/actions/events";

export function CancelRegistration({ eventId, slug }: { eventId: string; slug: string }) {
  const [pending, start] = useTransition();
  const [ask, setAsk] = useState(false);
  if (!ask) return <button className="text-sm font-semibold text-danger underline" onClick={() => setAsk(true)}>Cancel registration</button>;
  return (
    <p className="text-sm">Cancel your place?{" "}
      <button className="font-semibold text-danger underline" disabled={pending} onClick={() => start(async () => { await cancelEventRegistration(eventId, slug); })}>Yes, cancel</button>{" · "}
      <button className="font-semibold underline" onClick={() => setAsk(false)}>Keep it</button>
    </p>
  );
}
