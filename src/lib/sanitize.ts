import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "code",
  "pre",
  "hr",
];

/**
 * Sanitize rich-text journal HTML (Tiptap StarterKit output) to prevent stored XSS.
 * Disallows all inline event handlers, scripts, styles, and unsafe URLs.
 */
export function sanitizeJournalHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {},
    allowedSchemes: [],
    disallowedTagsMode: "discard",
  });
}

/**
 * Strip all HTML tags to plain text safely on both server and client.
 */
export function stripHtmlToText(html: string): string {
  const plain = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
  });
  return plain.replace(/\s+/g, " ").trim();
}

/**
 * Count words accurately from HTML or plain text by stripping markup first.
 */
export function countWords(htmlOrText: string): number {
  const plain = stripHtmlToText(htmlOrText);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}
