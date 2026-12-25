const BLOCKED_TAGS = ["script", "iframe", "object", "embed", "style", "link", "form"];

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

const decodeHtmlEntities = (text: string): string =>
  text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi,
    (match, entity: string) => {
      if (entity.startsWith("#")) {
        const isHex = entity[1]?.toLowerCase() === "x";
        const codePoint = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
        if (Number.isFinite(codePoint) && codePoint > 0 && codePoint <= 0x10ffff) {
          try {
            return String.fromCodePoint(codePoint);
          } catch {
            return match;
          }
        }
        return match;
      }

      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    }
  );

/**
 * Sanitizes blog HTML. Uses DOMParser in the browser and a conservative regex
 * fallback during static site generation, where DOMParser is unavailable.
 */
export const sanitizeHtml = (rawHtml: string): string => {
  if (typeof DOMParser === "undefined") {
    const withoutBlocked = BLOCKED_TAGS.reduce(
      (html, tag) =>
        html
          .replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi"), "")
          .replace(new RegExp(`<${tag}\\b[^>]*\\/?>`, "gi"), ""),
      rawHtml
    );

    return withoutBlocked
      .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(
        /\b(href|src|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]+)/gi,
        '$1="#"'
      );
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, "text/html");

  BLOCKED_TAGS.forEach((tag) => {
    doc.querySelectorAll(tag).forEach((element) => element.remove());
  });

  doc.body.querySelectorAll("*").forEach((element) => {
    Array.from(element.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();

      if (name.startsWith("on")) {
        element.removeAttribute(attribute.name);
      }

      if (
        (name === "href" || name === "src" || name === "xlink:href") &&
        value.startsWith("javascript:")
      ) {
        element.removeAttribute(attribute.name);
      }
    });
  });

  return doc.body.innerHTML;
};

/**
 * Strips HTML tags to plain text. Uses the same deterministic implementation
 * on the server and in the browser so hydrated text always matches the SSR HTML.
 */
export const stripHtml = (html: string): string => {
  const withoutNonContent = html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ");

  return decodeHtmlEntities(withoutNonContent).replace(/\s+/g, " ").trim();
};

export const getExcerpt = (content: string, maxLength: number): string => {
  const stripped = stripHtml(content);
  return stripped.length > maxLength
    ? `${stripped.substring(0, maxLength)}...`
    : stripped;
};
