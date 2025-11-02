import { Metadata } from "next";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose the JabOS plan that keeps your boxing gym operating at peak performance.",
};

const plans = [
  {
    name: "Starter",
    price: "$99",
    frequency: "per month",
    description: "Get organized with scheduling, memberships, and waitlists.",
    highlight: false,
    features: [
      "Unlimited members and bookings",
      "3 staff accounts",
      "Class templates & repeat scheduling",
      "Attendance & check-in tracking",
      "Member portal with workout logging",
    ],
  },
  {
    name: "Growth",
    price: "$179",
    frequency: "per month",
    description: "Accelerate operations with analytics and sparring workflows.",
    highlight: true,
    features: [
      "Everything in Starter",
      "Advanced analytics & dashboards",
      "Sparring matchmaker & notes",
      "Automated dunning sequences",
      "Coach performance reporting",
      "Priority product support",
    ],
  },
  {
    name: "Pro",
    price: "$279",
    frequency: "per month",
    description: "Multi-location support, API access, and white-glove onboarding.",
    highlight: false,
    features: [
      "Everything in Growth",
      "Unlimited staff accounts",
      "Dedicated success manager",
      "Custom roles & permissions",
      "Premium integrations & API sandbox",
      "Quarterly strategy reviews",
    ],
  },
];

const faqs = [
  {
    question: "Is there a contract?",
    answer:
      "No. JabOS is billed month-to-month. Upgrade, downgrade, or cancel anytime.",
  },
  {
    question: "Do you charge per member?",
    answer:
      "Never. We price based on the operational complexity of your gym so you can grow without surprise invoices.",
  },
  {
    question: "Do you help migrate from my existing tools?",
    answer:
      "Yes. Growth and Pro plans include migration support for classes, members, and Stripe subscriptions. Starter plan includes guided import templates.",
  },
  {
    question: "Can I try JabOS before paying?",
    answer:
      "Every plan starts with a 14-day free trial so your team can run classes, invite members, and test workflows.",
  },
];

export default function PricingPage() {
  return (
    <div className="bg-white">
      <section className="mx-auto max-w-4xl px-4 pb-16 pt-20 text-center md:px-6 md:pb-20">
        <Badge variant="secondary" className="bg-orange-100 text-orange-700">
          PRICING
        </Badge>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-zinc-950 md:text-5xl">
          Pricing that scales with every round your gym runs.
        </h1>
        <p className="mt-4 text-lg text-zinc-600">
          All plans include Stripe billing, Supabase security, the member portal, and full
          access to our boxing-specific automation suite.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`flex flex-col border-zinc-200 ${
                plan.highlight ? "ring-2 ring-orange-500" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  {plan.highlight ? (
                    <Badge className="bg-orange-500 text-white">
                      <Sparkles className="mr-1 h-3 w-3" />
                      Most popular
                    </Badge>
                  ) : null}
                </div>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-6 text-4xl font-semibold text-zinc-900">
                  {plan.price}
                  <span className="ml-2 text-sm font-normal text-zinc-500">
                    {plan.frequency}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="mt-auto space-y-3 text-sm text-zinc-600">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 text-orange-500" />
                    <span>{feature}</span>
                  </div>
                ))}
              </CardContent>
              <div className="p-6 pt-0">
                <Link href="/signup">
                  <Button
                    className={`w-full ${
                      plan.highlight
                        ? "bg-gradient-to-br from-orange-500 to-red-500"
                        : ""
                    }`}
                    variant={plan.highlight ? "default" : "secondary"}
                  >
                    Start free trial
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-5xl px-4 pb-20 md:px-6">
        <div className="grid gap-10 md:grid-cols-2">
          <Card className="border-zinc-200 bg-zinc-950 text-white">
            <CardHeader>
              <Badge variant="secondary" className="bg-orange-600 text-white">
                ADD-ONS
              </Badge>
              <CardTitle className="text-2xl">
                Level up with optional services
              </CardTitle>
              <CardDescription className="text-zinc-300">
                Serious about scaling? Our team pairs you with operations experts who have
                launched dozens of boxing gyms.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-zinc-300">
              <p>
                • Custom member app branding – $99/mo includes App Store deployment and
                push notifications.
              </p>
              <p>
                • Enterprise analytics package – $149/mo adds cohort retention, lifetime
                value projections, and revenue pacing alerts.
              </p>
              <p>
                • Ringside onboarding – One-time $1,200 includes onsite training for coaches
                and front desk staff.
              </p>
            </CardContent>
          </Card>
          <Card className="border-zinc-200">
            <CardHeader>
              <Badge variant="secondary" className="bg-zinc-100 text-zinc-700">
                SUPPORT
              </Badge>
              <CardTitle className="text-2xl">
                We&apos;re in your corner from day one.
              </CardTitle>
              <CardDescription>
                Email, in-app chat, and a private Slack for Growth &amp; Pro teams.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-zinc-600">
              <p>• Response times under 2 business hours</p>
              <p>• Dedicated success lead for Growth &amp; Pro plans</p>
              <p>• Trainer-focused documentation &amp; workflow library</p>
              <p>• Roadmap influence via quarterly advisory council</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="bg-zinc-950 py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center md:px-6">
          <h2 className="text-3xl font-semibold md:text-4xl">
            Ready to see JabOS in your gym?
          </h2>
          <p className="mt-4 text-lg text-zinc-300">
            Launch in under two weeks. We migrate data, configure Stripe, and train your
            staff so you can open the doors faster.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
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

      <section className="mx-auto max-w-4xl px-4 py-16 md:px-6">
        <h2 className="text-2xl font-semibold text-zinc-950 md:text-3xl">
          Questions, meet answers.
        </h2>
        <div className="mt-10 space-y-6 text-sm text-zinc-600">
          {faqs.map((faq) => (
            <div key={faq.question}>
              <h3 className="text-lg font-semibold text-zinc-900">{faq.question}</h3>
              <p className="mt-2">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
