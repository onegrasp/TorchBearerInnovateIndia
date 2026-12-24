import { describe, expect, it } from "vitest";
import { accountSchema, individualSchema, institutionSchema, isMinor } from "@/lib/validation/registration";
import { parseCsv, toCsv } from "@/lib/csv";
import { formatINR } from "@/lib/utils";

describe("registration validation", () => {
  it("requires a country code on mobile numbers", () => {
    expect(accountSchema.safeParse({ full_name: "Asha", email: "a@b.in", mobile: "9876543210", password: "abc12345" }).success).toBe(false);
    expect(accountSchema.safeParse({ full_name: "Asha", email: "a@b.in", mobile: "+91 98765 43210", password: "abc12345" }).success).toBe(true);
  });
  it("treats school students and under-18s as minors needing guardian details", () => {
    expect(isMinor("2015-01-01")).toBe(true);
    expect(isMinor("1995-01-01", "school_student")).toBe(true);
    expect(isMinor("1995-01-01", "graduate")).toBe(false);
    const base = { category: "school_student", date_of_birth: "2012-02-02", state: "Telangana", district: "Hyderabad", has_idea: "no" };
    expect(individualSchema.safeParse(base).success).toBe(false);
    expect(individualSchema.safeParse({ ...base, guardian_name: "Parent", guardian_email: "p@x.in" }).success).toBe(true);
  });
  it("needs a name and district when the institution is 'Other'", () => {
    const base = { state: "Telangana", institution_type: "private_college", principal_name: "Dr P", designation: "Dean", official_email: "a@b.edu" };
    expect(institutionSchema.safeParse(base).success).toBe(false);
    expect(institutionSchema.safeParse({ ...base, institution_name: "New College", district: "Warangal" }).success).toBe(true);
    expect(institutionSchema.safeParse({ ...base, institution_id: "00000000-0000-4000-8000-000000000001" }).success).toBe(true);
  });
});

describe("csv", () => {
  it("round-trips quoted values and blocks spreadsheet formulas", () => {
    const csv = toCsv([{ name: 'A "quoted", name', note: "=HYPERLINK(1)" }]);
    expect(csv).toContain("'=HYPERLINK");
    const rows = parseCsv(csv);
    expect(rows[1][0]).toBe('A "quoted", name');
  });
});

describe("money", () => {
  it("formats paise as rupees with Indian grouping", () => {
    expect(formatINR(2500000)).toBe("₹25,000");
    expect(formatINR(10000000)).toBe("₹1,00,000");
  });
});
