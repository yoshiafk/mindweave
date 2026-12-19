import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MindWeaveMark } from "@/components/brand/mindweave-logo";
import { ThemedIllustration } from "@/components/marketing/themed-illustration";
import { StoryStylePreview } from "@/components/marketing/story-style-preview";
import { MOODS, MOOD_CONFIG } from "@/types";

const RAW_WEEK_SNIPPETS = [
  {
    day: "Monday",
    mood: "Heavy",
    text: "Long afternoon of unfinished conversations. Took a slow ten-minute walk past the streetlights just to clear my head.",
  },
  {
    day: "Wednesday",
    mood: "Okay",
    text: "Stopped trying to solve everything before dinner. Sat with a cup of tea and wrote three honest lines instead.",
  },
  {
    day: "Friday",
    mood: "Good",
    text: "Said no to a late call and kept the evening quiet. First time this week my shoulders actually dropped.",
  },
];

const PRIVACY_FACTS = [
  {
    num: "01",
    text: "Every journal entry stays private to your account and is verified before anything is loaded or saved.",
  },
  {
    num: "02",
    text: "Choose Minimal during setup or in Settings to turn off stories, reflections, and pattern notes completely.",
  },
  {
    num: "03",
    text: "Guided reflections run without saving your writing in model history.",
  },
  {
    num: "04",
    text: "Download your entries, stories, and patterns as PDF, TXT, or JSON on Premium, or clear everything in one confirmed step from Settings.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* 1. Asymmetric editorial hero: typography left, CC0 ink illustration + mood strip right */}
      <section className="max-w-7xl 2xl:max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 lg:py-24 xl:py-28 grid lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-20 items-center">
        <div className="lg:col-span-6 flex flex-col items-start gap-5 lg:gap-6">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold font-serif tracking-tight text-[#3E4F6E] dark:text-[#8FA1C4] leading-[1.12]">
            Weave your thoughts into stories of healing
          </h1>

          <p className="text-base lg:text-lg text-muted-foreground max-w-xl leading-relaxed">
            MindWeave is a private journaling space that turns everyday writing into weekly narratives and grounded emotional patterns. No feeds, no streaks that punish missed days, and no forced optimism.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/register" />}
              className="rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-12 px-7 text-sm font-medium"
            >
              Start Writing Free
            </Button>
            <Link
              href="/pricing"
              className="text-sm font-medium text-[#3E4F6E] dark:text-[#8FA1C4] underline underline-offset-4 hover:opacity-80 min-h-11 inline-flex items-center px-1"
            >
              Compare Free and Premium
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 w-full">
          <figure className="rounded-3xl bg-[#EFECE4]/75 dark:bg-[#232328] border border-border/80 p-6 sm:p-8 flex flex-col gap-5">
            <div className="w-full max-w-[540px] mx-auto">
              <ThemedIllustration
                name="hero-reading"
                priority
                alt="Hand-drawn ink illustration of a person calmly reading beside a houseplant"
              />
            </div>
            <figcaption className="pt-4 border-t border-border/70 flex flex-col gap-2.5">
              <span className="text-xs text-muted-foreground font-medium">
                Mood palette recorded before and after each entry
              </span>
              <div className="grid grid-cols-5 gap-2">
                {MOODS.map((mood) => (
                  <div key={mood} className="flex flex-col gap-1">
                    <div
                      className="h-2.5 rounded-full border border-black/10 dark:border-white/15"
                      style={{ backgroundColor: MOOD_CONFIG[mood].cssVar }}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] text-foreground/85">{MOOD_CONFIG[mood].label}</span>
                  </div>
                ))}
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. Interactive showcase band: raw snippets + live 3-style story switcher */}
      <section className="border-y border-border/70 bg-muted/35 py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-7xl 2xl:max-w-[1360px] mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-16 items-start">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#3E4F6E] dark:text-[#8FA1C4] leading-tight">
                One week, three ways to read it back
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Write at least two entries during a week. Choose the voice that feels safest when MindWeave weaves them into a reflection.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {RAW_WEEK_SNIPPETS.map((snippet) => (
                <div
                  key={snippet.day}
                  className="rounded-xl bg-card border border-border/80 p-3.5 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[#3E4F6E] dark:text-[#8FA1C4]">{snippet.day}</span>
                    <span className="text-muted-foreground">Mood: {snippet.mood}</span>
                  </div>
                  <p className="text-xs text-foreground/85 leading-relaxed">{snippet.text}</p>
                </div>
              ))}
            </div>

            <div className="max-w-[280px] mx-auto lg:mx-0 pt-2">
              <ThemedIllustration name="story-reading" alt="" />
            </div>
          </div>

          <div className="lg:col-span-7 w-full lg:pt-2">
            <StoryStylePreview />
          </div>
        </div>
      </section>

      {/* 3. Alternating editorial feature bands (no copy-paste card grid) */}
      <section className="max-w-7xl 2xl:max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-16 sm:py-22 lg:py-28 w-full flex flex-col gap-16 sm:gap-20 lg:gap-28">
        {/* Band A: Daily writing sheet preview left, prose right */}
        <div className="grid md:grid-cols-12 gap-8 lg:gap-14 xl:gap-20 items-center">
          <figure className="md:col-span-6 rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground border-b border-border/70 pb-3">
              <span className="font-medium text-foreground">Evening check-in</span>
              <span>Focus mode ready</span>
            </div>
            <p className="font-serif text-sm sm:text-base leading-relaxed text-foreground/90">
              I noticed how much calmer the room felt after turning notifications off at eight. I did not finish every item on my list, and that finally felt okay for tonight.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/70">
              <span className="text-xs px-2.5 py-1 rounded-md bg-muted text-foreground/90">
                Before: Heavy
              </span>
              <span className="text-xs px-2.5 py-1 rounded-md bg-[#436654]/12 text-[#2F4D3E] dark:bg-[#A3C2B1]/15 dark:text-[#C4DEC9] font-medium">
                After: Okay
              </span>
              <span className="text-xs px-2.5 py-1 rounded-md border border-border text-muted-foreground">
                #boundaries
              </span>
              <span className="text-xs px-2.5 py-1 rounded-md border border-border text-muted-foreground">
                #evening-walk
              </span>
            </div>
          </figure>

          <div className="md:col-span-6 flex flex-col gap-3">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#3E4F6E] dark:text-[#8FA1C4]">
              Daily writing built for honesty
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              Check in with your mood before you write and again after you finish. Add plain tags like grief, anxiety, or boundaries to organize entries without turning your journal into a spreadsheet.
            </p>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              A full-screen focus mode clears away navigation while you type, and quiet prompts appear only after a pause.
            </p>
          </div>
        </div>

        {/* Band B: Prose left, strolling illustration right */}
        <div className="grid md:grid-cols-12 gap-8 lg:gap-14 xl:gap-20 items-center">
          <div className="md:col-span-6 order-2 md:order-1 flex flex-col gap-3">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#3E4F6E] dark:text-[#8FA1C4]">
              Emotional patterns and memory calendar
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              Review your mood balance over 7, 30, or 90 days alongside a monthly calendar. After 7 days of writing, Premium accounts can surface recurring triggers and calming habits grounded in your own words.
            </p>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              Older entries stay safely archived on Free plans so restoring full history never means starting over.
            </p>
          </div>

          <div className="md:col-span-6 order-1 md:order-2 rounded-3xl bg-[#EFECE4]/65 dark:bg-[#232328] border border-border/80 p-6 sm:p-8">
            <div className="w-full max-w-[460px] mx-auto">
              <ThemedIllustration
                name="patterns-strolling"
                alt="Hand-drawn ink illustration of a person taking a calm outdoor walk"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Privacy & user control sanctuary band */}
      <section className="border-y border-border/70 bg-muted/40 py-14 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="max-w-7xl 2xl:max-w-[1360px] mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 text-[#2F4D3E] dark:text-[#A3C2B1] text-sm font-medium">
              <Lock aria-hidden="true" className="w-4 h-4" />
              Privacy and control
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#3E4F6E] dark:text-[#8FA1C4]">
              What stays under your control
            </h2>
            <div className="max-w-[260px] pt-1">
              <ThemedIllustration name="privacy-meditating" alt="" />
            </div>
          </div>

          <ol className="lg:col-span-8 grid sm:grid-cols-2 gap-6 lg:gap-8 lg:pt-2">
            {PRIVACY_FACTS.map((fact) => (
              <li
                key={fact.num}
                className="flex flex-col gap-2.5 border-t border-border/80 pt-4"
              >
                <span className="font-serif text-sm font-bold text-[#3E4F6E] dark:text-[#8FA1C4] tabular-nums">
                  {fact.num}
                </span>
                <p className="text-sm sm:text-[15px] text-foreground/90 leading-relaxed max-w-md">{fact.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Closing asymmetric editorial banner */}
      <section className="max-w-7xl 2xl:max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-16 sm:py-22 lg:py-28">
        <div className="rounded-3xl bg-[#EFECE4]/70 dark:bg-[#232328] border border-border/80 p-8 sm:p-10 lg:p-12 xl:p-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="flex flex-col items-start gap-3">
            <MindWeaveMark size="md" />
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[#3E4F6E] dark:text-[#8FA1C4]">
              Give your thoughts a quiet place to land
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
              Create a free account for daily journaling and weekly Third Person stories. Upgrade only if you want unlimited history, reflections, and personal downloads.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/register" />}
              className="rounded-xl bg-[#4A5B7C] hover:bg-[#3A4A68] text-white h-12 px-8 text-sm font-medium"
            >
              Create Free Account
            </Button>
            <Link
              href="/pricing"
              className="text-sm font-medium text-[#3E4F6E] dark:text-[#8FA1C4] underline underline-offset-4 hover:opacity-80 min-h-11 inline-flex items-center px-2"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
