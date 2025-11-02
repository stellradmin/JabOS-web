import { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "About JabOS",
  description:
    "Learn why JabOS exists, how we build for boxing gyms, and the team behind the platform.",
};

const values = [
  {
    title: "Coach empathy",
    description:
      "We shadow real trainers, front desk teams, and owners to design features that fit ringside workflows.",
  },
  {
    title: "Operational excellence",
    description:
      "We obsess over reliability, performance, and guardrails so you can trust JabOS on busy fight nights.",
  },
  {
    title: "Member-first experience",
    description:
      "Delight the fighters who walk in your doors with modern booking, progress tracking, and communication.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24">
      <div className="max-w-3xl space-y-6">
        <Badge variant="secondary" className="bg-zinc-100 text-zinc-700">
          OUR STORY
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 md:text-5xl">
          Boxing gyms deserve software that understands the grind.
        </h1>
        <p className="text-lg text-zinc-600">
          JabOS started inside a cramped, sweat-soaked training facility in Brooklyn. We
          were juggling clipboards, shared spreadsheets, and payment links while trying to
          keep classes full and fighters progressing. Nothing in the market respected the
          pace, precision, and people-first focus required to run a boxing gym. So we built
          it.
        </p>
        <p className="text-lg text-zinc-600">
          Today, JabOS is a full-stack CRM powering independent boxing gyms across North
          America. We combine operational tooling with coaching insights so your team can
          deliver unforgettable member experiences while keeping revenue predictable.
        </p>
      </div>

      <section className="mt-16 grid gap-6 md:grid-cols-3">
        {values.map((value) => (
          <Card key={value.title} className="border-zinc-200">
            <CardHeader>
              <CardTitle>{value.title}</CardTitle>
              <CardDescription>{value.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="mt-16 grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-zinc-200">
          <CardHeader>
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
              HOW WE BUILD
            </Badge>
            <CardTitle className="text-2xl">
              A platform grounded in proven operations.
            </CardTitle>
            <CardDescription>
              We merge modern engineering with the real-world cadence of training camps,
              fight nights, and community-building.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-sm text-zinc-600">
            <p>
              The JabOS backend is production-ready: Supabase with strict row-level
              security, Stripe subscription workflows, and typed server actions. Our team
              ships frontend features alongside coaches and owners to ensure every tap,
              swipe, and report feels intuitive.
            </p>
            <p>
              We release improvements every two weeks, prioritizing feedback from the gyms
              in our advisory collective. Accessibility, mobile responsiveness, and staff
              training materials accompany every major launch.
            </p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-zinc-50">
          <CardHeader>
            <Badge variant="secondary" className="bg-zinc-200 text-zinc-700">
              TEAM
            </Badge>
            <CardTitle>Built by operators, sports technologists, and fight fans.</CardTitle>
            <CardDescription>
              Our founding crew blends supabase experts, Stripe veterans, and former
              trainers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-zinc-600">
            <p>• Maria Diaz, CEO – Former head coach at Iron City Boxing</p>
            <p>• Theo Ramirez, CTO – Security-focused full-stack engineer</p>
            <p>• Priya Desai, Product Lead – Previously at Stripe, specializes in billing</p>
            <p>• Jordan Kim, Success Lead – Onboards every new JabOS gym personally</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-16">
        <Card className="border-zinc-200">
          <CardHeader>
            <Badge variant="secondary" className="bg-zinc-100 text-zinc-700">
              ROADMAP
            </Badge>
            <CardTitle className="text-2xl">
              What&apos;s next for JabOS
            </CardTitle>
            <CardDescription>
              We continue to extend the platform with coaching intelligence and automations
              that keep you in the ring.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-sm text-zinc-600">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 mb-3">
                Recent Platform Updates
              </h3>
              <ul className="space-y-2">
                <li>• Enhanced analytics with member lifetime value reporting</li>
                <li>• Multi-location support with slug-based routing</li>
                <li>• Automated dunning workflows for failed payments</li>
                <li>• Real-time class booking and waitlist management</li>
                <li>• Integrated sparring partner matching system</li>
                <li>• Comprehensive member profile and progress tracking</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-16 rounded-3xl bg-zinc-950 px-8 py-12 text-white md:px-12">
        <Badge variant="secondary" className="bg-orange-600 text-white">
          JOIN US
        </Badge>
        <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
          We match the pace of your gym—and we&apos;re just getting started.
        </h2>
        <p className="mt-4 max-w-2xl text-zinc-300">
          Whether you&apos;re an owner, coach, or operations lead, we&apos;d love to hear how
          JabOS can supercharge your gym. Reach out and we&apos;ll schedule a ringside tour of
          the platform.
        </p>
        <Separator className="my-8 bg-white/10" />
        <div className="space-y-3 text-sm text-zinc-300">
          <p>Email: hello@jabos.app</p>
          <p>Headquarters: Brooklyn, NY • Remote-first team</p>
        </div>
      </section>
    </div>
  );
}
