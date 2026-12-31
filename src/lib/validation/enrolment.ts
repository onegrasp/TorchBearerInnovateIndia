import { z } from "zod";
import { isMinor } from "./registration";

const student = z.object({
  full_name: z.string().trim().min(2, "enter the full name").max(120),
  email: z.string().trim().toLowerCase().email("the email address is not valid"),
  date_of_birth: z.string().trim().refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v) && new Date(v) < new Date(), "write the date of birth as YYYY-MM-DD"),
});

/** One line: name, email, date of birth. */
export function parseStudentRow(row: string[]) {
  const [full_name = "", email = "", date_of_birth = ""] = row;
  const p = student.safeParse({ full_name, email, date_of_birth });
  if (!p.success) return { ok: false as const, error: p.error.issues[0].message };
  return { ok: true as const, student: { ...p.data, category: isMinor(p.data.date_of_birth) ? "school_student" : "college_student" } };
}
