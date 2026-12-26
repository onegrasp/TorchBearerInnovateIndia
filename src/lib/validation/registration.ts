import { z } from "zod";

const mobile = z.string().trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^\+[0-9]{8,15}$/.test(v), "Enter the mobile number with country code, like +91 98765 43210");

export const accountSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  mobile,
  password: z.string().min(8, "Use at least 8 characters").max(72)
    .regex(/[A-Za-z]/, "Include at least one letter").regex(/[0-9]/, "Include at least one number"),
});

export const consentSchema = z.object({
  accept_terms: z.literal(true, { error: "Please accept the terms and privacy notice to continue" }),
});

export const investorSchema = z.object({
  category: z.enum(["indian_company", "mnc", "angel_investor", "venture_capital", "private_equity",
    "international_investor", "corporate_innovation", "industry_partner"], { error: "Choose your investor category" }),
  country: z.string().trim().min(2, "Enter your country"),
  organisation_name: z.string().trim().min(2, "Enter your company or organisation name"),
  designation: z.string().trim().max(120).optional().default(""),
  website: z.string().trim().max(200).optional().default("")
    .refine((v) => !v || /^https?:\/\/.+\..+/.test(v), "Start the website with https://"),
  hq_city: z.string().trim().max(80).optional().default(""),
  sectors: z.array(z.string()).max(20).default([]),
  preferred_stages: z.array(z.string()).max(6).default([]),
  engagement_types: z.array(z.string()).max(8).default([]),
  ygic_roles: z.array(z.string()).max(4).default([]),
  investment_range: z.string().trim().max(80).optional().default(""),
});

export const institutionSchema = z.object({
  state: z.enum(["Andhra Pradesh", "Telangana"], { error: "Choose the state" }),
  institution_type: z.enum(["government_school", "private_school", "government_college", "private_college",
    "university", "engineering_college", "polytechnic", "iti", "research_institution"], { error: "Choose the institution type" }),
  institution_id: z.string().uuid().optional().or(z.literal("")).default(""),
  institution_name: z.string().trim().max(200).optional().default(""),
  district: z.string().trim().max(80).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  proof_details: z.string().trim().max(500).optional().default(""),
  principal_name: z.string().trim().min(2, "Enter the principal or director's name"),
  designation: z.string().trim().max(120).optional().default(""),
  official_email: z.string().trim().toLowerCase().email("Enter the institution's official email"),
  student_strength_band: z.string().optional().default(""),
  departments: z.array(z.string()).max(30).default([]),
}).superRefine((v, ctx) => {
  if (!v.institution_id) {
    if (v.institution_name.length < 3) ctx.addIssue({ code: "custom", path: ["institution_name"], message: "Enter the institution's full name" });
    if (v.district.length < 2) ctx.addIssue({ code: "custom", path: ["district"], message: "Enter the district" });
  }
});

export const individualSchema = z.object({
  category: z.enum(["school_student", "iti_student", "diploma_student", "college_student", "graduate",
    "aspiring_entrepreneur", "women_entrepreneur", "phd_scholar", "academician", "faculty", "researcher",
    "working_professional", "government_employee"], { error: "Choose what describes you best" }),
  subcategory: z.string().trim().max(80).optional().default(""),
  date_of_birth: z.string().refine((v) => {
    const d = new Date(v); const now = new Date();
    return !Number.isNaN(d.getTime()) && d < now && d.getFullYear() > now.getFullYear() - 100;
  }, "Enter your date of birth"),
  state: z.string().trim().max(80).optional().default(""),
  district: z.string().trim().max(80).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  institution_id: z.string().uuid().optional().or(z.literal("")).default(""),
  invite_code: z.string().trim().max(12).optional().default(""),
  current_organisation: z.string().trim().max(160).optional().default(""),
  course_or_designation: z.string().trim().max(120).optional().default(""),
  discipline: z.string().trim().max(120).optional().default(""),
  has_idea: z.enum(["yes", "no", "exploring"], { error: "Tell us if you already have an idea" }),
  share_with_institution: z.boolean().default(false),
  guardian_name: z.string().trim().max(120).optional().default(""),
  guardian_relationship: z.string().trim().max(40).optional().default(""),
  guardian_email: z.string().trim().max(160).optional().default(""),
  guardian_mobile: z.string().trim().max(20).optional().default(""),
}).superRefine((v, ctx) => {
  if (isMinor(v.date_of_birth, v.category)) {
    if (v.guardian_name.length < 2) ctx.addIssue({ code: "custom", path: ["guardian_name"], message: "Enter your parent or guardian's name" });
    if (!/^\S+@\S+\.\S+$/.test(v.guardian_email)) ctx.addIssue({ code: "custom", path: ["guardian_email"], message: "Enter your parent or guardian's email so they can give consent" });
  }
});

export function isMinor(dob: string, category?: string) {
  if (category === "school_student") return true;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return false;
  const eighteen = new Date(d); eighteen.setFullYear(d.getFullYear() + 18);
  return eighteen > new Date();
}

export const registrationSchema = z.discriminatedUnion("audience", [
  z.object({ audience: z.literal("investor"), account: accountSchema, details: investorSchema, consent: consentSchema }),
  z.object({ audience: z.literal("institution"), account: accountSchema, details: institutionSchema, consent: consentSchema }),
  z.object({ audience: z.literal("individual"), account: accountSchema, details: individualSchema, consent: consentSchema }),
]);
export type RegistrationInput = z.input<typeof registrationSchema>;
export type Audience = "investor" | "institution" | "individual";
