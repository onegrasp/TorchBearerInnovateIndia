// Shared option lists and copy. Values match database check constraints.

export const INVESTOR_CATEGORIES = [
  { value: "indian_company", label: "Indian company" },
  { value: "mnc", label: "Multinational company (MNC)" },
  { value: "angel_investor", label: "Angel investor" },
  { value: "venture_capital", label: "Venture capital firm" },
  { value: "private_equity", label: "Private equity firm" },
  { value: "international_investor", label: "International investor" },
  { value: "corporate_innovation", label: "Corporate innovation team" },
  { value: "industry_partner", label: "Industry partner" },
] as const;

export const ENGAGEMENT_TYPES = [
  { value: "equity", label: "Equity" }, { value: "debt", label: "Debt" }, { value: "grant", label: "Grant" },
  { value: "sponsorship", label: "Sponsorship" }, { value: "licensing", label: "Licensing" },
  { value: "procurement", label: "Procurement" }, { value: "mentoring", label: "Mentoring" },
  { value: "partnership", label: "Partnership" },
] as const;

export const YGIC_ROLES = [
  { value: "attend", label: "Attend YGIC" }, { value: "jury", label: "Join the jury" },
  { value: "speaker", label: "Speak" }, { value: "mentor", label: "Mentor teams" },
] as const;

export const PROJECT_STAGES = [
  { value: "concept", label: "Concept" }, { value: "research", label: "Research" },
  { value: "prototype", label: "Prototype" }, { value: "mvp", label: "MVP" },
  { value: "pilot", label: "Pilot" }, { value: "market_ready", label: "Market-ready" },
] as const;

export const SECTORS = [
  "Agriculture", "Health", "Education", "Climate and energy", "Water and sanitation", "Fintech",
  "Manufacturing", "Mobility", "Social impact", "Artificial intelligence", "Biotechnology", "Other",
] as const;

export const INSTITUTION_TYPES = [
  { value: "government_school", label: "Government school" },
  { value: "private_school", label: "Private school" },
  { value: "government_college", label: "Government college" },
  { value: "private_college", label: "Private college" },
  { value: "university", label: "University" },
  { value: "engineering_college", label: "Engineering college" },
  { value: "polytechnic", label: "Polytechnic" },
  { value: "iti", label: "ITI" },
  { value: "research_institution", label: "Research institution" },
] as const;

export const STATES = ["Andhra Pradesh", "Telangana"] as const;

export const STUDENT_STRENGTH = ["Under 250", "250–500", "500–1,000", "1,000–3,000", "Over 3,000"] as const;

export const INDIVIDUAL_CATEGORIES = [
  { value: "school_student", label: "School student", sub: ["Classes 6–8", "Classes 9–10", "Classes 11–12"] },
  { value: "iti_student", label: "ITI student" },
  { value: "diploma_student", label: "Diploma student" },
  { value: "college_student", label: "College student" },
  { value: "graduate", label: "Graduate" },
  { value: "aspiring_entrepreneur", label: "Aspiring entrepreneur" },
  { value: "women_entrepreneur", label: "Women entrepreneur" },
  { value: "phd_scholar", label: "PhD scholar" },
  { value: "academician", label: "Academician" },
  { value: "faculty", label: "Faculty" },
  { value: "researcher", label: "Researcher" },
  { value: "working_professional", label: "Working professional" },
  { value: "government_employee", label: "Government employee" },
] as const;

export const SUPPORT_OPTIONS = [
  { value: "mentoring", label: "Mentoring" }, { value: "funding", label: "Funding" },
  { value: "prototype_support", label: "Prototype support" }, { value: "lab_access", label: "Lab or technical support" },
  { value: "partnerships", label: "Industry partnerships" }, { value: "scholarship", label: "Scholarship" },
  { value: "market_access", label: "Market access" },
] as const;

export const EVENT_TYPES = [
  { value: "monthly_meetup", label: "Monthly Hyderabad Innovation Meetup" },
  { value: "student_showcase", label: "Student Innovation Showcase" },
  { value: "researcher_forum", label: "Researcher and Professional Innovation Forum" },
  { value: "sector_challenge", label: "Sector-specific challenge" },
  { value: "institutional_challenge", label: "Institutional innovation challenge" },
  { value: "ygic_flagship", label: "YGIC flagship championship" },
  { value: "investor_networking", label: "Investor networking session" },
  { value: "programme_orientation", label: "Torchbearer Programme orientation" },
] as const;

export function labelOf(list: readonly { value: string; label: string }[], v: string | null | undefined) {
  return list.find((x) => x.value === v)?.label ?? v ?? "";
}

export const PROJECT_STATUS_LABEL: Record<string, string> = {
  draft: "Draft", submitted: "Submitted", screening: "In screening", needs_clarification: "Needs your answer",
  eligible: "Eligible", shortlisted: "Shortlisted", presentation_scheduled: "Presentation scheduled",
  presented: "Presented", award_decision: "Award decision", closed: "Closed", withdrawn: "Withdrawn",
};
export const PROJECT_PIPELINE = ["draft", "submitted", "screening", "eligible", "shortlisted", "presentation_scheduled", "presented", "award_decision", "closed"];

export const WHO_CAN_PARTICIPATE = [
  { group: "School students", detail: "Classes 6–8, 9–10 and 11–12, with a parent's consent" },
  { group: "ITI and diploma students", detail: "Hands-on, skill-led ideas" },
  { group: "College students and graduates", detail: "Products, services and research" },
  { group: "Aspiring and women entrepreneurs", detail: "From first idea to first customer" },
  { group: "PhD scholars and researchers", detail: "Research with real-world use" },
  { group: "Academicians and faculty", detail: "Lead, mentor or present" },
  { group: "Working professionals", detail: "Ideas from the problems you see at work" },
  { group: "Government employees", detail: "Better public services" },
  { group: "Schools, colleges and universities", detail: "Nominate students and run challenges" },
  { group: "Indian and international investors", detail: "Companies, angels, VCs and partners" },
];

export const AUDIENCE_COPY: Record<"investor" | "institution" | "individual", { title: string; intro: string; next: string[] }> = {
  investor: {
    title: "Register as an investor",
    intro: "For companies, angels, VC and PE firms, international investors and industry partners.",
    next: ["We verify your organisation", "You see screened projects whose teams opted in", "You request introductions; teams accept before details are shared"],
  },
  institution: {
    title: "Register your institution",
    intro: "For schools, colleges and universities. You'll be the institution's nodal officer.",
    next: ["We review and approve your institution", "You get an invite link and QR code for students", "You track nominations, events and reports"],
  },
  individual: {
    title: "Register as an individual",
    intro: "For students from Class 6, graduates, entrepreneurs, researchers, faculty and professionals.",
    next: ["Your dashboard asks one question: do you have an idea?", "Submit it for YGIC, or start discovering one", "Register for monthly Hyderabad events"],
  },
};
