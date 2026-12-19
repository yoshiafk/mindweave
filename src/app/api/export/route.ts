import { NextResponse } from "next/server";
import { z } from "zod";
import { format } from "date-fns";
import { jsPDF } from "jspdf";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import { stripHtmlToText } from "@/lib/sanitize";
import { logAudit } from "@/lib/audit";
import { checkApiRateLimit } from "@/lib/rate-limit";

const exportSchema = z.object({
  format: z.enum(["json", "txt", "pdf"]).default("json"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  includeStories: z.boolean().default(true),
  includeInsights: z.boolean().default(true),
});

export async function POST(req: Request) {
  const authResult = await requireAuth([PERMISSIONS.EXPORT_DATA]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const rl = await checkApiRateLimit(`export:${userId}`);
  if (rl && !rl.success) {
    return NextResponse.json(
      { success: false, message: "Please wait a moment before preparing another download." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = exportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid export options", errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { format: exportFormat, startDate, endDate, includeStories, includeInsights } = parsed.data;

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    const [entries, stories, insights] = await Promise.all([
      prisma.journalEntry.findMany({
        where: {
          userId,
          ...(Object.keys(dateFilter).length > 0 ? { entryDate: dateFilter } : {}),
        },
        orderBy: { entryDate: "asc" },
        include: { reflections: true },
      }),
      includeStories
        ? prisma.weeklyStory.findMany({
            where: { userId },
            orderBy: { weekStartDate: "asc" },
          })
        : Promise.resolve([]),
      includeInsights
        ? prisma.patternInsight.findMany({
            where: { userId },
            orderBy: { createdAt: "asc" },
          })
        : Promise.resolve([]),
    ]);

    await logAudit({
      userId,
      action: "export_data",
      resourceType: "user",
      resourceId: userId,
      status: "success",
    });

    const timestamp = format(new Date(), "yyyy-MM-dd");

    if (exportFormat === "json") {
      const payload = {
        exportedAt: new Date().toISOString(),
        entries: entries.map((e) => ({
          id: e.id,
          entryDate: format(e.entryDate, "yyyy-MM-dd"),
          text: stripHtmlToText(e.entryText),
          moodBefore: e.moodBefore,
          moodAfter: e.moodAfter,
          tags: e.tags,
          wordCount: e.wordCount,
          reflections: e.reflections.map((r) => r.reflectionText),
        })),
        ...(includeStories
          ? {
              stories: stories.map((s) => ({
                id: s.id,
                weekStartDate: format(s.weekStartDate, "yyyy-MM-dd"),
                weekEndDate: format(s.weekEndDate, "yyyy-MM-dd"),
                title: s.storyTitle,
                narrativeStyle: s.narrativeStyle,
                content: s.storyContent,
                keyThemes: s.keyThemes,
                strengthRecognition: s.strengthRecognition,
              })),
            }
          : {}),
        ...(includeInsights
          ? {
              insights: insights.map((i) => ({
                id: i.id,
                type: i.insightType,
                title: i.insightTitle,
                description: i.insightDescription,
              })),
            }
          : {}),
      };

      return new NextResponse(JSON.stringify(payload, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="mindweave-export-${timestamp}.json"`,
        },
      });
    }

    if (exportFormat === "txt") {
      const lines: string[] = [
        "MINDWEAVE JOURNAL ARCHIVE",
        `Exported: ${timestamp}`,
        "=".repeat(48),
        "",
      ];

      entries.forEach((e) => {
        lines.push(`Date: ${format(e.entryDate, "MMMM d, yyyy")}`);
        if (e.moodBefore || e.moodAfter) {
          lines.push(`Mood: ${e.moodBefore ?? "-"} -> ${e.moodAfter ?? "-"}`);
        }
        if (e.tags.length > 0) {
          lines.push(`Tags: ${e.tags.map((t) => `#${t}`).join(" ")}`);
        }
        lines.push("");
        lines.push(stripHtmlToText(e.entryText));
        if (e.reflections.length > 0) {
          lines.push("");
          lines.push(`Reflection: ${e.reflections[0].reflectionText}`);
        }
        lines.push("");
        lines.push("-".repeat(48));
        lines.push("");
      });

      if (includeStories && stories.length > 0) {
        lines.push("WEEKLY STORIES");
        lines.push("=".repeat(48));
        lines.push("");
        stories.forEach((s) => {
          lines.push(`${s.storyTitle || "Weekly Story"} (${format(s.weekStartDate, "MMM d")} - ${format(s.weekEndDate, "MMM d, yyyy")})`);
          lines.push("");
          lines.push(s.storyContent);
          lines.push("");
          lines.push("-".repeat(48));
          lines.push("");
        });
      }

      if (includeInsights && insights.length > 0) {
        lines.push("EMOTIONAL PATTERNS");
        lines.push("=".repeat(48));
        lines.push("");
        insights.forEach((i) => {
          lines.push(`• ${i.insightTitle || "Insight"}: ${i.insightDescription || ""}`);
        });
      }

      return new NextResponse(lines.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": `attachment; filename="mindweave-export-${timestamp}.txt"`,
        },
      });
    }

    // PDF format using jsPDF
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 48;
    const maxWidth = pageWidth - margin * 2;
    let y = margin;

    const ensureSpace = (needed = 20) => {
      if (y + needed > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
    };

    const writeWrapped = (text: string, size: number, bold = false, color: [number, number, number] = [42, 42, 42]) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      doc.setTextColor(color[0], color[1], color[2]);
      const wrapped = doc.splitTextToSize(text, maxWidth) as string[];
      wrapped.forEach((line) => {
        ensureSpace(size * 1.45);
        doc.text(line, margin, y);
        y += size * 1.45;
      });
    };

    writeWrapped("MindWeave Journal Archive", 20, true, [74, 91, 124]);
    writeWrapped(`Exported on ${timestamp}`, 10, false, [107, 107, 107]);
    y += 16;

    entries.forEach((e) => {
      ensureSpace(40);
      writeWrapped(format(e.entryDate, "EEEE, MMMM d, yyyy"), 12, true, [74, 91, 124]);
      const metaParts = [];
      if (e.moodBefore || e.moodAfter) metaParts.push(`Mood: ${e.moodBefore ?? "-"} -> ${e.moodAfter ?? "-"}`);
      if (e.tags.length > 0) metaParts.push(`Tags: ${e.tags.map((t) => `#${t}`).join(" ")}`);
      if (metaParts.length > 0) {
        writeWrapped(metaParts.join("  |  "), 9, false, [107, 107, 107]);
      }
      y += 4;
      writeWrapped(stripHtmlToText(e.entryText) || "(Empty entry)", 10, false);
      y += 14;
    });

    if (includeStories && stories.length > 0) {
      doc.addPage();
      y = margin;
      writeWrapped("Weekly Stories", 16, true, [74, 91, 124]);
      y += 12;
      stories.forEach((s) => {
        ensureSpace(40);
        writeWrapped(
          `${s.storyTitle || "Weekly Story"} (${format(s.weekStartDate, "MMM d")} – ${format(s.weekEndDate, "MMM d, yyyy")})`,
          12,
          true,
          [74, 91, 124]
        );
        y += 4;
        writeWrapped(s.storyContent, 10, false);
        y += 16;
      });
    }

    const pdfBytes = doc.output("arraybuffer");
    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="mindweave-export-${timestamp}.pdf"`,
      },
    });
  } catch (error) {
    console.error("POST /api/export error:", error);
    return NextResponse.json(
      { success: false, message: "Could not prepare your download." },
      { status: 500 }
    );
  }
}
