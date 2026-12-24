import { Card } from "@/components/ui/card";

export function DataTable({ caption, head, children, empty }: { caption: string; head: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-border bg-background text-left text-xs uppercase tracking-wider text-subtle-foreground"><tr>{head.map((h) => <th key={h} scope="col" className="whitespace-nowrap px-4 py-3">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing here yet.</p>}
    </Card>
  );
}
export const td = "px-4 py-3 align-top";
