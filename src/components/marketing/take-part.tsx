import { Briefcase, Building2, FlaskConical, GraduationCap, Handshake, Landmark, Laptop, Rocket, School, UserRound, Users, Wrench } from "lucide-react";
import { RegisterButton } from "@/components/registration/register-button";
import { cn } from "@/lib/utils";

const COLUMNS = [
  { title: "Individuals", audience: "individual" as const, icon: UserRound, tone: "bg-[#f4f5fd] border-[#dfe2f5]", items: [
    ["School students", School], ["ITI and diploma students", Laptop], ["College students and graduates", GraduationCap],
    ["PhD scholars and researchers", FlaskConical], ["Academicians and faculty", Users], ["Aspiring and women entrepreneurs", Rocket],
    ["Working professionals", Briefcase], ["Government employees", Landmark],
  ] },
  { title: "Institutions", audience: "institution" as const, icon: Building2, tone: "bg-[#eef6fd] border-[#d3e6f7]", items: [
    ["Schools", School], ["Colleges", GraduationCap], ["Universities", Landmark], ["Polytechnics and ITIs", Wrench],
  ] },
  { title: "Investors", audience: "investor" as const, icon: Handshake, tone: "bg-[#eefaf4] border-[#cfeedd]", items: [
    ["Companies", Building2], ["Angel investors", UserRound], ["VC and PE firms", Landmark], ["Industry partners", Handshake],
  ] },
] as const;

/** "Who can take part" in three columns, each with its own register button. */
export function TakePart() {
  return (
    <section id="take-part" aria-labelledby="take-part-title" className="border-t border-border bg-white py-12">
      <div className="container-page">
        <div className="text-center">
          <h2 id="take-part-title" className="inline-block rounded-full bg-primary px-8 py-3 text-2xl font-semibold text-white sm:text-4xl">Who can <span className="text-[#8fb0ff]">take part?</span></h2>
          <p className="mt-4 text-lg text-primary">A platform for every dreamer, creator and enabler.</p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[2fr_1fr_1fr]">
          {COLUMNS.map((c) => (
            <div key={c.title} className={cn("flex flex-col rounded-2xl border p-6", c.tone)}>
              <div className="text-center">
                <span className="mx-auto grid size-20 place-items-center rounded-full bg-white text-primary shadow-sm"><c.icon className="size-10" aria-hidden /></span>
                <h3 className="mt-4 inline-block rounded-full bg-primary px-6 py-2 text-lg font-semibold text-white">{c.title}</h3>
              </div>
              <ul className={cn("mt-5 grid gap-3 border-t border-primary/10 pt-5", c.items.length > 4 && "sm:grid-cols-2")}>
                {c.items.map(([label, Icon]) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary"><Icon className="size-5" aria-hidden /></span>
                    <span className="text-sm font-semibold text-primary">{label}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6 text-center"><RegisterButton audience={c.audience} /></div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center font-semibold italic text-primary">Innovate • Collaborate • Grow</p>

      </div>
    </section>
  );
}
