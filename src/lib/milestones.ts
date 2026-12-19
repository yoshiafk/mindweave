import prisma from "@/lib/prisma";

interface UserMilestoneStats {
  totalEntries: number;
  totalWords: number;
  totalStories: number;
  currentStreak: number;
}

interface MilestoneDef {
  type: string;
  title: string;
  description: string;
  condition: (stats: UserMilestoneStats) => boolean;
}

const MILESTONE_DEFINITIONS: MilestoneDef[] = [
  {
    type: "first_entry",
    title: "First Step Taken",
    description: "You wrote your first journal entry. Every quiet habit begins with a single line.",
    condition: (s) => s.totalEntries >= 1,
  },
  {
    type: "first_story",
    title: "Your First Story",
    description: "Your words were woven into your very first weekly narrative.",
    condition: (s) => s.totalStories >= 1,
  },
  {
    type: "7_day_streak",
    title: "One Week Strong",
    description: "7 consecutive days of showing up for yourself.",
    condition: (s) => s.currentStreak >= 7,
  },
  {
    type: "30_day_streak",
    title: "A Month of Showing Up",
    description: "30 consecutive days of steady self-reflection.",
    condition: (s) => s.currentStreak >= 30,
  },
  {
    type: "50_entries",
    title: "Fifty Reflections",
    description: "You've written 50 entries, building a meaningful archive of growth.",
    condition: (s) => s.totalEntries >= 50,
  },
  {
    type: "100_entries",
    title: "One Hundred Pages",
    description: "100 entries written. Thank you for honoring your own voice.",
    condition: (s) => s.totalEntries >= 100,
  },
  {
    type: "10000_words",
    title: "Ten Thousand Words",
    description: "You've put over 10,000 honest words onto the page.",
    condition: (s) => s.totalWords >= 10000,
  },
];

function computeCurrentStreak(entryDates: Date[]): number {
  if (entryDates.length === 0) return 0;

  const toDateStr = (d: Date) =>
    `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
      d.getUTCDate()
    ).padStart(2, "0")}`;

  const unique = new Set(entryDates.map(toDateStr));
  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const yesterdayUtc = new Date(todayUtc);
  yesterdayUtc.setUTCDate(yesterdayUtc.getUTCDate() - 1);

  const cursor = unique.has(toDateStr(todayUtc))
    ? new Date(todayUtc)
    : unique.has(toDateStr(yesterdayUtc))
    ? new Date(yesterdayUtc)
    : null;

  if (!cursor) return 0;

  let streak = 0;
  while (unique.has(toDateStr(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export async function checkAndCreateMilestones(userId: number) {
  try {
    const [entries, totalStories, existing] = await Promise.all([
      prisma.journalEntry.findMany({
        where: { userId },
        select: { entryDate: true, wordCount: true },
      }),
      prisma.weeklyStory.count({ where: { userId } }),
      prisma.milestone.findMany({
        where: { userId },
        select: { milestoneType: true },
      }),
    ]);

    const existingTypes = new Set(existing.map((m) => m.milestoneType));
    const stats: UserMilestoneStats = {
      totalEntries: entries.length,
      totalWords: entries.reduce((sum, e) => sum + (e.wordCount ?? 0), 0),
      totalStories,
      currentStreak: computeCurrentStreak(entries.map((e) => e.entryDate)),
    };

    const newlyAchieved = [];
    for (const def of MILESTONE_DEFINITIONS) {
      if (!existingTypes.has(def.type) && def.condition(stats)) {
        const created = await prisma.milestone.create({
          data: {
            userId,
            milestoneType: def.type,
            milestoneTitle: def.title,
            milestoneDescription: def.description,
          },
        });
        newlyAchieved.push(created);
      }
    }

    return newlyAchieved;
  } catch (error) {
    console.error("Failed to evaluate milestones:", error);
    return [];
  }
}
