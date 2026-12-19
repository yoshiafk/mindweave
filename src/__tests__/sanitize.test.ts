import { describe, expect, it } from "vitest";
import { countWords, sanitizeJournalHtml, stripHtmlToText } from "@/lib/sanitize";

describe("sanitizeJournalHtml", () => {
  it("preserves safe Tiptap formatting tags", () => {
    const input = "<p>Hello <strong>world</strong> and <em>quiet</em> days.</p><ul><li>Walk</li></ul><blockquote>Rest</blockquote>";
    expect(sanitizeJournalHtml(input)).toBe(input);
  });

  it("strips scripts, event handlers, iframes, styles, and javascript URLs", () => {
    const malicious =
      '<p onclick="alert(1)" style="color:red">Safe</p>' +
      "<script>alert('xss')</script>" +
      '<iframe src="https://evil.test"></iframe>' +
      '<a href="javascript:alert(1)">click</a>' +
      '<img src="x" onerror="alert(2)">';

    const cleaned = sanitizeJournalHtml(malicious);
    expect(cleaned).not.toContain("<script");
    expect(cleaned).not.toContain("onclick");
    expect(cleaned).not.toContain("onerror");
    expect(cleaned).not.toContain("<iframe");
    expect(cleaned).not.toContain("javascript:");
    expect(cleaned).not.toContain("style=");
    expect(cleaned).toContain("<p>Safe</p>");
  });
});

describe("stripHtmlToText", () => {
  it("removes all tags and collapses whitespace", () => {
    expect(stripHtmlToText("<h1>Title</h1><p>One   two\n\nthree.</p>")).toBe(
      "TitleOne two three."
    );
    expect(stripHtmlToText("<p>Hello   <strong>friend</strong></p>")).toBe(
      "Hello friend"
    );
  });
});

describe("countWords", () => {
  it("counts words accurately across HTML and plain text", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("<p>   </p>")).toBe(0);
    expect(countWords("<p>One <strong>two</strong> three four</p>")).toBe(4);
    expect(countWords("  just   three\twords ")).toBe(3);
  });
});
