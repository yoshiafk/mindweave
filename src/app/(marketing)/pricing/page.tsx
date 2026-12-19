import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const FREE_ITEMS = [
  "Daily journaling with mood check-ins and themes",
  "7-day journal archive",
  "Weekly woven story (Third Person)",
  "Gentle writing prompts",
  "Writing rhythm and mood balance",
];

const PREMIUM_ITEMS = [
  "Everything in Free",
  "Unlimited journal archive and memory calendar",
  "Gentle reflections after each entry",
  "Emotional patterns after 7 days of writing",
  "All 3 story voices: Third Person, Letter, Chapter",
  "Monthly reflection letter",
  "Download your journal as PDF, TXT, or JSON",
];

const FAQS = [
  {
    q: "What happens to entries older than 7 days on the Free plan?",
    a: "Older entries stay saved in your account. The Free plan limits viewing to the last 7 days; upgrading restores access to your full history, and you can delete your data anytime.",
  },
  {
    q: "How many entries are needed for a weekly story?",
    a: "At least 2 entries written within the same week. Free accounts weave stories in Third Person; Premium adds Letter to Yourself and Chapter Format.",
  },
  {
    q: "Can I journal without guided reflections or stories?",
    a: "Yes. Choose Minimal during setup or anytime in Settings to turn off stories, reflections, and emotional patterns.",
  },
];

export default function PricingPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-24 flex flex-col gap-12 sm:gap-16">
      <div className="text-center flex flex-col gap-3">
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
          Simple, transparent pricing
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
          Start free for daily journaling and weekly stories. Add Premium only when you want longer history, reflections, and exports.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
        <Card className="rounded-2xl border-border p-6 sm:p-7 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold font-serif">Free</h2>
            <p className="text-3xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
              $0 <span className="text-xs font-sans font-normal text-muted-foreground">no card required</span>
            </p>
            <p className="text-xs text-muted-foreground">Daily writing and weekly Third Person stories.</p>
          </div>
          <ul className="flex flex-col gap-2.5 flex-1">
            {FREE_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <Check aria-hidden="true" className="w-4 h-4 text-[#436654] dark:text-[#A3C2B1] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/register" />}
            className="w-full rounded-xl h-11"
          >
            Start Free Account
          </Button>
        </Card>

        <Card className="rounded-2xl border-[#4A5B7C]/40 bg-gradient-to-br from-[#4A5B7C]/[0.05] to-[#B8A9C9]/[0.12] p-6 sm:p-7 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold font-serif">Premium</h2>
              <Badge variant="secondary" className="text-[10px]">
                Annual saves 33%
              </Badge>
            </div>
            <p className="text-3xl font-bold font-serif text-[#4A5B7C] dark:text-[#8FA1C4]">
              $3.33{" "}
              <span className="text-xs font-sans font-normal text-muted-foreground">
                / month ($39.99/yr or $4.99/mo)
              </span>
            </p>
            <p className="text-xs text-muted-foreground">7-day free trial. Cancel anytime.</p>
          </div>
          <ul className="flex flex-col gap-2.5 flex-1">
            {PREMIUM_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <Check aria-hidden="true" className="w-4 h-4 text-[#4A5B7C] dark:text-[#8FA1C4] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Button
            nativeButton={false}
            render={<Link href="/register" />}
            className="w-full rounded-xl h-11 bg-[#4A5B7C] hover:bg-[#3A4A68] text-white"
          >
            Start 7-Day Free Trial
          </Button>
        </Card>
      </div>

      <section className="flex flex-col gap-4 max-w-2xl mx-auto w-full">
        <h2 className="text-xl font-bold font-serif text-center text-[#4A5B7C] dark:text-[#8FA1C4]">
          Questions about plans and privacy
        </h2>
        <div className="flex flex-col gap-3">
          {FAQS.map((faq) => (
            <Card key={faq.q} className="rounded-2xl border-border p-5 flex flex-col gap-1.5">
              <h3 className="text-sm font-semibold">{faq.q}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{faq.a}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
