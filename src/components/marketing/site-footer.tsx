import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { SITE } from "@/lib/site";

const COLS = [
  { title: "Take part", links: [["/ygic", "YGIC championship"], ["/events", "Events calendar"], ["/ygic/how-it-works", "Application process"], ["/torchbearer-programme", "Torchbearer Programme"], ["/have-an-idea", "I have an idea"], ["/discover-your-idea", "Help me find an idea"]] },
  { title: "Partners", links: [["/institutions", "Schools and colleges"], ["/investors", "Investors and companies"], ["/contact?topic=investors", "Investor enquiry"], ["/contact?topic=institutions", "Institution enquiry"]] },
  { title: "Organisation", links: [["/about", "About and OneGrasp"], ["/media", "Photos, videos and press"], ["/#magazine", "Awardees Magazine"], ["/blogs", "Blogs"], ["/stories", "Stories"], ["/verify", "Verify a certificate"]] },
  { title: "Policies", links: [["/privacy", "Privacy notice"], ["/terms", "Terms of use"], ["/refund-policy", "Refund and cancellation"], ["/safeguarding", "Child safeguarding"]] },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#071631] text-white">
      <div className="h-1 bg-accent" aria-hidden />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[1.1fr_2fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
            Torchbearer Innovate India is an innovation programme of {SITE.org}, Hyderabad. Students share their ideas at the Youth Global Innovation Championship (YGIC), and mentors help them keep building.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-white/80">
            <li className="flex items-center gap-2.5"><Phone className="size-4 text-accent" aria-hidden /><a href={SITE.phoneHref} className="hover:text-white">{SITE.phone}</a></li>
            <li className="flex items-center gap-2.5"><Mail className="size-4 text-accent" aria-hidden /><a href={`mailto:${SITE.email}`} className="hover:text-white">{SITE.email}</a></li>
            <li className="flex items-center gap-2.5"><MapPin className="size-4 text-accent" aria-hidden />{SITE.city}</li>
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLS.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-semibold text-white">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="text-sm text-white/80 hover:text-white hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-white/55">
          <p>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</p>
          <p>Outcomes such as investment, scholarships, publication and recognition depend on evaluation and are never guaranteed.</p>
        </div>
      </div>
    </footer>
  );
}
