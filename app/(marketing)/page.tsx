import Link from "next/link";
import Image from "next/image";
import { Check, LineChart, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    title: "Dynamic Class Scheduling",
    description:
      "Build templates, launch recurring sessions, and track attendance in real-time with capacity alerts.",
    icon: Users,
  },
  {
    title: "Payments That Just Work",
    description:
      "Stripe subscriptions, invoices, and failed payment recovery built for boxing gyms’ recurring revenue.",
    icon: LineChart,
  },
  {
    title: "Member Progress Tracking",
    description:
      "Log workouts, rounds, timer presets, and sparring notes so every coach stays aligned on athlete progress.",
    icon: Check,
  },
  {
    title: "Enterprise-Grade Security",
    description:
      "Row level security, CSRF protection, and audit-ready policies keep your member data locked down.",
    icon: Shield,
  },
];

const metrics = [
  { label: "Gyms powered", value: "120+" },
  { label: "Monthly bookings", value: "48k" },
  { label: "Member retention lift", value: "+18%" },
  { label: "Coach satisfaction", value: "4.9/5" },
];

const tiers = [
  {
    name: "Starter",
    price: "$99",
    description: "Perfect for boutique boxing gyms getting organized.",
    highlighted: false,
    features: [
      "Up to 3 staff accounts",
      "Unlimited members",
      "Class templates & waitlists",
      "Built-in round timer",
      "Email notifications",
    ],
  },
  {
    name: "Growth",
    price: "$179",
    description: "Our most popular plan for multi-coach operations.",
    highlighted: true,
    features: [
      "Everything in Starter",
      "Advanced analytics & dashboards",
      "Sparring matchmaker",
      "Automated failed payment recovery",
      "Priority support",
    ],
  },
  {
    name: "Pro",
    price: "$279",
    description: "Scale up with API access and white-glove onboarding.",
    highlighted: false,
    features: [
      "Everything in Growth",
      "Custom branding",
      "Coach performance reports",
      "Dedicated success manager",
      "Integration sandbox",
    ],
  },
];

export default function MarketingHomePage() {
  return (
    <div className="bg-white">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-white" />
        <div className="relative mx-auto flex max-w-6xl flex-col overflow-hidden px-4 pb-16 pt-20 md:px-6 md:pb-24 lg:flex-row lg:items-center lg:gap-16 lg:pb-32">
          <div className="flex-1 space-y-8">
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">
              PURPOSE BUILT FOR BOXING
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
              Keep rounds running, members booked, and revenue on target.
            </h1>
            <p className="max-w-2xl text-lg text-zinc-600 md:text-xl">
              JabOS unifies scheduling, membership, payments, and athlete performance in a
              single operating system for boxing gyms. Built with coaches, for coaches.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/signup">
                <Button className="h-12 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 px-7 text-base font-semibold shadow-lg shadow-orange-200 transition hover:shadow-xl">
                  Start your free 14-day trial
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="h-12 rounded-lg px-7 text-base">
                  Explore the platform
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-6 pt-8 sm:grid-cols-4">
              {metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 flex-1 lg:mt-0">
            <Card className="border-none bg-zinc-950 text-white shadow-2xl">
              <CardHeader className="border-none">
                <CardTitle className="text-2xl font-semibold">
                  Your evening classes at a glance
                </CardTitle>
                <CardDescription className="text-sm text-zinc-400">
                  Coaches get a live roster, waitlist, and member tags without leaving the
                  floor.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                  <div className="flex items-center justify-between text-sm text-zinc-400">
                    <span>5:30 PM • Technique</span>
                    <span>Capacity 10/12</span>
                  </div>
                  <Separator className="bg-zinc-800" />
                  <div className="space-y-2 text-sm">
                    {["Ava P. • Southpaw", "Jeremiah L. • Welterweight", "Gia R. • New Member"].map(
                      (item) => (
                        <div
                          key={item}
                          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
                        >
                          <span>{item}</span>
                          <span className="text-xs text-emerald-400">Checked in</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
                <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                  <div className="flex items-center justify-between text-sm text-zinc-400">
                    <span>7:00 PM • Sparring</span>
                    <span>Capacity 6/8</span>
                  </div>
                  <Separator className="bg-zinc-800" />
                  <div className="space-y-2 text-sm">
                    {["Kai D. • Southpaw", "Jonah R. • Lightweight", "Ariana S. • Orthodox"].map(
                      (item) => (
                        <div
                          key={item}
                          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
                        >
                          <span>{item}</span>
                          <span className="text-xs text-amber-400">Waitlist</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="bg-zinc-100 text-zinc-700">
            PLATFORM
          </Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 md:text-4xl">
            Every round of your gym, handled.
          </h2>
          <p className="mt-4 text-lg text-zinc-600">
            JabOS connects your member experience from a visitor&apos;s first class to their
            next title fight. No more spreadsheets, no more duct-taped apps.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title} className="h-full border-zinc-200">
              <CardHeader className="flex flex-row items-start gap-3">
                <feature.icon className="h-5 w-5 text-orange-500" />
                <div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-zinc-600">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-orange-500" />
                    Coach-friendly UI with quick actions
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-orange-500" />
                    Real-time sync with the member portal
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-orange-500" />
                    Mobile-ready interface for on-the-go ops
                  </li>
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section
        id="integrations"
        className="bg-zinc-50 py-20 dark:bg-zinc-950/90"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 md:flex-row md:px-6">
          <div className="flex-1 space-y-6">
            <Badge variant="secondary" className="bg-zinc-200 text-zinc-700">
              CONNECTED STACK
            </Badge>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 md:text-4xl">
              Plug into Stripe, Supabase, and the tools you already rely on.
            </h2>
            <p className="text-lg text-zinc-600">
              Pre-built integrations, secure webhooks, and a service-layer that was
              architected for multi-tenant boxing gyms. JabOS keeps your data in sync from
              the first signup to the final bell.
            </p>
            <ul className="space-y-4 text-sm text-zinc-600">
              <li className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 text-orange-500" />
                <span>
                  Stripe for subscriptions, one-off passes, equipment upsells, and invoice
                  automation.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 text-orange-500" />
                <span>
                  Supabase-backed auth with magic links, password login, and role-based
                  permissions.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="mt-1 h-4 w-4 text-orange-500" />
                <span>
                  Resend email workflows for reminders, failed payments, and onboarding
                  drips.
                </span>
              </li>
            </ul>
          </div>
          <div className="flex-1">
            <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl">
              <div className="relative h-full w-full">
                <Image
                  src="/images/dashboard-overview.svg"
                  alt="JabOS dashboard overview"
                  width={960}
                  height={720}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-sm text-white">
                Real-time operational dashboard with class load, revenue pacing, and member
                health signals.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="success-stories" className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-zinc-200">
            <CardHeader>
              <Badge variant="secondary" className="bg-zinc-100 text-zinc-700">
                CASE STUDY
              </Badge>
              <CardTitle className="text-2xl">
                Iron City Boxing grew recurring revenue 26% in three months.
              </CardTitle>
              <CardDescription>
                &ldquo;We replaced five different tools with JabOS. Our coaches run classes
                from their phones, members never miss a round, and I finally have a real
                forecast.&rdquo;
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-zinc-600">
              <p>
                Founder &amp; Head Coach Maria Diaz consolidated scheduling, payments, and
                member comms into JabOS. Within a quarter, her team cut admin work by 12
                hours per week and boosted trial-to-member conversion to 54%.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-orange-500" />
                  0 failed payments slip through thanks to automated dunning.
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-orange-500" />
                  Coaches use the timer presets and workout logging from tablets on the
                  floor.
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-orange-500" />
                  Member churn dropped to an all-time low of 3.4%.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-zinc-200 bg-zinc-50">
            <CardHeader>
              <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                BUILT FOR COACHES
              </Badge>
              <CardTitle className="text-2xl">
                A front desk, operations cockpit, and fighter journal in one.
              </CardTitle>
              <CardDescription>
                JabOS gives owners, coaches, and members the same source of truth, tuned to
                their role.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 text-sm text-zinc-600">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                    Owners
                  </h3>
                  <p>Track revenue pacing, class utilization, and member retention.</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                    Coaches
                  </h3>
                  <p>Manage rosters, log sparring notes, and run timer presets on the fly.</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                    Members
                  </h3>
                  <p>Book classes, view training history, and stay on track with progress.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="pricing" className="bg-zinc-950 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="bg-orange-500 text-white">
              PRICING
            </Badge>
            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
              Simple plans built around how boxing gyms operate.
            </h2>
            <p className="mt-4 text-lg text-zinc-300">
              Every tier includes unlimited members, class booking, and full access to the
              member portal.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {tiers.map((tier) => (
              <Card
                key={tier.name}
                className={`flex flex-col border-zinc-800 bg-zinc-900 ${
                  tier.highlighted ? "ring-2 ring-orange-500" : ""
                }`}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {tier.name}
                    {tier.highlighted ? (
                      <Badge className="bg-orange-500 text-white">Popular</Badge>
                    ) : null}
                  </CardTitle>
                  <CardDescription className="text-zinc-300">
                    {tier.description}
                  </CardDescription>
                  <div className="mt-6 text-4xl font-semibold text-white">
                    {tier.price}
                    <span className="ml-1 text-sm font-normal text-zinc-400">
                      /month
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="mt-auto space-y-3 text-sm text-zinc-300">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3">
                      <Check className="mt-1 h-4 w-4 text-orange-400" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </CardContent>
                <div className="p-6 pt-0">
                  <Link href="/signup">
                    <Button
                      className={`w-full ${
                        tier.highlighted
                          ? "bg-gradient-to-br from-orange-500 to-red-500"
                          : "bg-white text-zinc-900 hover:bg-zinc-100"
                      }`}
                    >
                      Choose plan
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="faq"
        className="mx-auto max-w-4xl px-4 py-20 md:px-6"
      >
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="bg-zinc-100 text-zinc-700">
            FAQ
          </Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 md:text-4xl">
            Frequently asked questions
          </h2>
        </div>
        <div className="mt-12 space-y-8 text-zinc-600">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900">
              Does JabOS integrate with my existing website?
            </h3>
            <p className="mt-2">
              Yes. Embed booking widgets and member portal links anywhere. The platform
              also exposes APIs and webhooks for deeper customization.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-zinc-900">
              Can members manage their own memberships?
            </h3>
            <p className="mt-2">
              Members can update payment methods, switch plans, and cancel directly from
              the JabOS member portal—no staff intervention required.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-zinc-900">
              How long does onboarding take?
            </h3>
            <p className="mt-2">
              Most gyms launch within 7–10 days. Our team migrates classes, members, and
              subscriptions, then trains your staff on best practices.
            </p>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-zinc-950 py-16 text-white">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center md:px-6">
          <Badge variant="secondary" className="bg-orange-600 text-white">
            READY TO LAUNCH
          </Badge>
          <h2 className="text-3xl font-semibold md:text-4xl">
            Give your fighters and front desk the experience they deserve.
          </h2>
          <p className="max-w-2xl text-lg text-zinc-300">
            Book a guided tour with our team and see how JabOS replaces your stack—without
            replacing your workflow.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/signup">
              <Button className="h-12 rounded-lg bg-white px-6 text-base font-semibold text-zinc-900 hover:bg-zinc-100">
                Start free trial
              </Button>
            </Link>
            <Link href="mailto:hello@jabos.app">
              <Button variant="outline" className="h-12 rounded-lg border-white px-6 text-base text-white hover:bg-white/10">
                Talk to sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
