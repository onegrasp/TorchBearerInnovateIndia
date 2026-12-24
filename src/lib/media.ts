/**
 * Real OneGrasp media used on the public site.
 * Files live in /public/media. `original` is the full-size source on onegrasp.com;
 * run `npm run media:fetch` to replace the web copies with the originals.
 */

export type Photo = { src: string; alt: string; caption: string; original: string; w: number; h: number };
export type Video = { id: string; title: string; label: string; thumb: string };
export type PressItem = {
  src: string; original: string; publication: string; language: "Telugu" | "English";
  date: string; edition?: string; page?: string; headline: string; headlineEnglish: string;
};

const WP = "https://onegrasp.com/wp-content/uploads/2026/12/";
const p = (file: string, wpFile: string, alt: string, caption: string, w = 1179, h = 787): Photo =>
  ({ src: `/media/${file}.webp`, original: WP + wpFile, alt, caption, w, h });

export const YGIC_2026 = {
  name: "YGIC 2026",
  date: "19 December 2026",
  venue: "Haritha Hotel, Kadapa, Andhra Pradesh",
  partners: "OneGrasp × PACE Council",
  prizes: [
    { place: "First prize", amount: 1000000 },
    { place: "Second prize", amount: 500000 },
    { place: "Third prize", amount: 300000 },
  ],
};

export const AWARDS_2026 = {
  name: "The Torchbearer Awards 2026",
  date: "5 December 2026",
  venue: "Delhi Public School, Miyapur (Bowrampet), Hyderabad",
  partner: "In association with DPS Miyapur",
  chiefGuest: "Jayesh Ranjan, Special Chief Secretary, Government of Telangana",
  projects: [
    { domain: "Robotics", name: "DVIRUPA" },
    { domain: "Space technology", name: "SCV AEGIS – MK II" },
    { domain: "Agricultural technology", name: "Smart Automatic Insect Catching System" },
    { domain: "Medical technology", name: "SYN LAB" },
    { domain: "Health technology", name: "ALGA LUNG" },
  ],
};

export const HERO_PHOTO = p("ygic/ygic-568", "CSP00568-scaled.jpg",
  "A packed hall of students and young professionals at YGIC 2026 in Kadapa", "Participants at YGIC 2026, Kadapa");

export const YGIC_PHOTOS: Photo[] = [
  p("ygic/ygic-652", "CSP00652-scaled.jpg", "First prize winner of YGIC 2026 receiving a ₹10,000 cheque and trophy on stage", "First prize, YGIC 2026"),
  p("ygic/ygic-177", "CSP00177-scaled.jpg", "A judge listens to school students explaining their robotics project at their stall", "Judging round: school robotics team"),
  p("ygic/ygic-073", "CSP00073-scaled.jpg", "A student explains the AQUAVOLT project to a judge holding the team's brochure", "Team AQUAVOLT presents to the jury"),
  p("ygic/ygic-378", "CSP00378-scaled.jpg", "Hundreds of student participants standing in the YGIC 2026 hall", "Participants at the opening"),
  p("ygic/ygic-688", "CSP00688-scaled.jpg", "Second prize winner of YGIC 2026 with the jury and organisers", "Second prize, YGIC 2026"),
  p("ygic/ygic-054", "CSP00054-scaled.jpg", "A young student in a green blazer demonstrates his idea on a laptop to a judge", "Live demonstration at the idea stalls"),
  p("ygic/ygic-368", "CSP00368-scaled.jpg", "Dignitaries on stage in front of the OneGrasp and PACE Council YGIC 2026 banner", "Inaugural session with dignitaries"),
  p("ygic/ygic-078", "CSP00078-scaled.jpg", "Judges take notes while a college team walks them through their project", "Evaluation at the project tables"),
  p("ygic/ygic-712", "CSP00712-scaled.jpg", "Third prize winner of YGIC 2026 receiving a ₹3,000 cheque", "Third prize, YGIC 2026"),
  p("ygic/ygic-117", "CSP00117-scaled.jpg", "A participant in a green blazer answers questions from two jury members", "One-to-one jury questions"),
  p("ygic/ygic-736", "CSP00736-scaled.jpg", "A school team in uniform receives a certificate of merit on stage", "School team recognised on stage"),
  p("ygic/ygic-028", "CSP00028-scaled.jpg", "The jury panel discusses a project at one of the stalls", "Jury panel at the stalls"),
  p("ygic/ygic-369", "CSP00369-scaled.jpg", "Guests of honour standing on stage at the YGIC 2026 opening", "Guests of honour"),
];

export const AWARDS_PHOTOS: Photo[] = [
  p("awards/awards-stage", "WhatsApp-Image-2026-12-05-at-8.22.23-PM-7.jpeg", "Award-winning student innovators with the chief guest and DPS leadership on stage", "Winners with the chief guest"),
  p("awards/awards-honour", "WhatsApp-Image-2026-12-05-at-8.22.23-PM-5.jpeg", "A framed honour presented on stage at DPS Miyapur", "Felicitation on stage"),
  p("awards/awards-felicitation", "WhatsApp-Image-2026-12-05-at-8.22.23-PM-2.jpeg", "Guests felicitated on stage in front of the DPS Miyapur and OneGrasp backdrop", "Guests felicitated"),
  p("awards/awards-trophies", "WhatsApp-Image-2026-12-05-at-8.22.22-PM-8.jpeg", "Five Torchbearer Award trophies with medals and certificates on a table", "The five Torchbearer Award trophies", 1180, 787),
];

const yt = (id: string, label: string, title: string, thumb: string): Video => ({ id, label, title, thumb: `/media/video/${thumb}.webp` });
export const VIDEOS = {
  trailer: yt("diqKBroaeQA", "Trailer", "DPS – The Torchbearer: five projects, one vision", "trailer"),
  teaser: yt("qqULxVG-gbE", "Teaser", "The Torchbearer Awards 2026 teaser", "teaser"),
  documentary: yt("s51O3QWV22M", "Full documentary", "DPS – The Torchbearer, the full documentary", "documentary"),
  episodes: [
    yt("p3EFjkECj0s", "Episode 1", "DPS – The Torchbearer, episode 1", "episode-1"),
    yt("xZ7Cu8GlNSM", "Episode 2", "DPS – The Torchbearer, episode 2", "episode-2"),
    yt("tQrUdSoc13g", "Episode 3", "DPS – The Torchbearer, episode 3", "episode-3"),
    yt("R_RR4XD3mwk", "Episode 4", "DPS – The Torchbearer, episode 4", "episode-r"),
    yt("EG_Z91ZZxYU", "Episode 5", "DPS – The Torchbearer, episode 5", "episode-4"),
  ],
};

const press = (file: string, wpFile: string, x: Omit<PressItem, "src" | "original">): PressItem =>
  ({ src: `/media/press/${file}.webp`, original: WP + wpFile, ...x });

const TELUGU_HEADLINE_EN = "Education is not complete with marks alone; give priority to creativity";
export const PRESS: PressItem[] = [
  press("english-daily", "WhatsApp-Image-2026-12-07-at-1.16.58-PM.jpeg", { publication: "English daily", language: "English", date: "2026-12-06",
    headline: "Education Is Not Just About Marks; Creativity Must Be Encouraged: Jayesh Ranjan", headlineEnglish: "Five young innovators honoured at OneGrasp's Torchbearer Awards 2026 at DPS Miyapur" }),
  press("eenadu", "WhatsApp-Image-2026-12-07-at-1.17.02-PM-1.jpeg", { publication: "Eenadu", language: "Telugu", date: "2026-12-06", edition: "Telangana (Cyberabad)",
    headline: "విద్యార్థుల్లో సృజనాత్మకతను పెంపొందించాలి", headlineEnglish: "Creativity must be nurtured in students" }),
  press("sakshi", "WhatsApp-Image-2026-12-07-at-1.17.02-PM.jpeg", { publication: "Sakshi", language: "Telugu", date: "2026-12-06", edition: "Quthbullapur", page: "9",
    headline: "సృజనాత్మకత పెంపొందించాలి", headlineEnglish: "Creativity must be nurtured" }),
  press("andhra-prabha", "WhatsApp-Image-2026-12-07-at-1.16.59-PM.jpeg", { publication: "Andhra Prabha", language: "Telugu", date: "2026-12-06", edition: "Hyderabad", page: "21",
    headline: "మార్కులతోనే విద్య పూర్తికాదు.. సృజనాత్మకతకు ప్రాధాన్యం ఇవ్వాలి", headlineEnglish: TELUGU_HEADLINE_EN }),
  press("ninadam", "WhatsApp-Image-2026-12-07-at-1.17.02-PM-2.jpeg", { publication: "Ninadam", language: "Telugu", date: "2026-12-06", page: "4",
    headline: "మార్కులతోనే విద్య పూర్తికాదు.. సృజనాత్మకతకు ప్రాధాన్యం ఇవ్వాలి", headlineEnglish: TELUGU_HEADLINE_EN }),
  press("navabhoomi", "WhatsApp-Image-2026-12-07-at-1.17.00-PM.jpeg", { publication: "Navabhoomi", language: "Telugu", date: "2026-12-06", page: "8",
    headline: "మార్కులతోనే విద్య పూర్తికాదు.. సృజనాత్మకతకు ప్రాధాన్యం ఇవ్వాలి", headlineEnglish: TELUGU_HEADLINE_EN }),
  press("telugu-feature", "WhatsApp-Image-2026-12-07-at-1.17.03-PM-1.jpeg", { publication: "Telugu daily", language: "Telugu", date: "2026-12-06",
    headline: "ఐదుగురు బాల ఆవిష్కర్తలకు వన్‌గ్రాస్ప్ టార్చ్‌బేరర్ అవార్డులు", headlineEnglish: "OneGrasp Torchbearer Awards for five young innovators" }),
  press("telugu-daily", "WhatsApp-Image-2026-12-07-at-1.17.03-PM.jpeg", { publication: "Telugu daily", language: "Telugu", date: "2026-12-06",
    headline: "మార్కులతోనే విద్య పూర్తికాదు.. సృజనాత్మకతకు ప్రాధాన్యం ఇవ్వాలి", headlineEnglish: TELUGU_HEADLINE_EN }),
];

export const ONEGRASP_FACTS = [
  { value: "500+", label: "International conferences organised" },
  { value: "11", label: "Academic disciplines" },
  { value: "70+", label: "Countries reached" },
];

export const photo = (name: string): Photo =>
  [...YGIC_PHOTOS, ...AWARDS_PHOTOS, HERO_PHOTO].find((p) => p.src.includes(name)) ?? HERO_PHOTO;
