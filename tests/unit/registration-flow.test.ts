import { describe, expect, it } from "vitest";
import { renderEmail } from "@/lib/email/templates";
import { parseStudentRow } from "@/lib/validation/enrolment";
import { individualSchema } from "@/lib/validation/registration";

describe("student enrolment rows", () => {
  it("accepts an adult with name, email and date of birth", () => {
    const r = parseStudentRow(["Priya Sharma", " Priya@Example.com", "2000-03-18"]);
    expect(r.ok && r.student.email).toBe("priya@example.com");
    expect(r.ok && r.student.category).toBe("college_student");
  });
  it("enrols under-18s as school students", () => {
    const r = parseStudentRow(["Ravi", "r@x.in", "2015-01-01"]);
    expect(r.ok && r.student.category).toBe("school_student");
  });
  it("rejects impossible dates", () => {
    expect(parseStudentRow(["Asha", "a@x.in", "2001-02-31"]).ok).toBe(false);
    expect(parseStudentRow(["Asha", "a@x.in", "18-03-2004"]).ok).toBe(false);
  });
});

describe("registration", () => {
  it("no longer asks about an idea up front", () => {
    const r = individualSchema.safeParse({ category: "graduate", date_of_birth: "1999-01-01" });
    expect(r.success && r.data.has_idea).toBe("exploring");
  });
});

describe("emails", () => {
  it("escapes what people typed and links to the right page", () => {
    const m = renderEmail("student_invite", { name: "A", institution: "<b>x</b>" }, "https://site.test")!;
    expect(m.html).not.toContain("<b>x</b>");
    expect(m.text).toContain("https://site.test/forgot-password");
  });
  it("puts the ID pass and amount in the receipt", () => {
    const m = renderEmail("payment_receipt", { name: "A", amount_paise: 200000, pass_number: "TII-ID-000001" }, "https://site.test")!;
    expect(m.text).toContain("TII-ID-000001");
    expect(m.text).toContain("₹2,000");
  });
  it("returns nothing for an unknown template", () => {
    expect(renderEmail("nope", {}, "https://site.test")).toBeNull();
  });
});
