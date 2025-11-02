"use client";

import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const footerLinks = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/#integrations", label: "Integrations" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/#success-stories", label: "Success Stories" },
      { href: "/#contact", label: "Contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/#support", label: "Support" },
      { href: "/#security", label: "Security" },
      { href: "/#roadmap", label: "Roadmap" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12 md:px-6">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-sm">
                🥊
              </span>
              JabOS
            </div>
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
              Purpose-built CRM for boxing gyms. Keep classes full, members engaged, and
              revenue flowing with a platform your coaches actually love to use.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
            {footerLinks.map((section) => (
              <div key={section.title} className="space-y-3 text-sm">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  {section.title}
                </h3>
                <ul className="space-y-2 text-zinc-600">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="transition hover:text-zinc-900"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex flex-col justify-between gap-4 text-xs text-zinc-500 md:flex-row">
          <p>&copy; {new Date().getFullYear()} JabOS. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/#security">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
