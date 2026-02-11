export interface MarkdownSection {
  heading: string;
  body: string;
}

/**
 * Split Tiptap HTML content by heading tags (h1, h2, h3).
 * Falls back to splitting by paragraphs if no headings found.
 */
export function splitByHeadings(html: string): MarkdownSection[] {
  if (!html || !html.trim()) return [];

  const headingRegex = /<h([1-3])(?:\s[^>]*)?>(.+?)<\/h\1>/gi;
  const matches: Array<{ index: number; fullMatch: string; text: string }> = [];

  let match: RegExpExecArray | null;
  while ((match = headingRegex.exec(html)) !== null) {
    matches.push({
      index: match.index,
      fullMatch: match[0],
      text: stripHtmlTags(match[2]),
    });
  }

  if (matches.length === 0) {
    return splitByParagraphs(html);
  }

  const sections: MarkdownSection[] = [];

  for (let i = 0; i < matches.length; i++) {
    const bodyStart = matches[i].index + matches[i].fullMatch.length;
    const bodyEnd = i + 1 < matches.length ? matches[i + 1].index : html.length;
    const body = html.slice(bodyStart, bodyEnd).trim();

    sections.push({
      heading: matches[i].text.trim(),
      body,
    });
  }

  return sections.filter((s) => s.heading);
}

/**
 * Fallback: split by <p> tags when no headings are present.
 */
function splitByParagraphs(html: string): MarkdownSection[] {
  const paraRegex = /<p(?:\s[^>]*)?>(.+?)<\/p>/gi;
  const sections: MarkdownSection[] = [];

  let match: RegExpExecArray | null;
  while ((match = paraRegex.exec(html)) !== null) {
    const text = stripHtmlTags(match[1]).trim();
    if (text) {
      sections.push({
        heading: text.length > 60 ? text.slice(0, 57) + '...' : text,
        body: match[0],
      });
    }
  }

  return sections;
}

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}
