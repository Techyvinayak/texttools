
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";

marked.setOptions({
  gfm: true,
  breaks: true,
  headerIds: false,
});

function protectCode(text) {
  const blocks = [];

  const protectedText = text.replace(
    /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`)/g,
    (match) => {
      const token = `CODEPROTECTED${blocks.length}END`;
      blocks.push(match);
      return token;
    }
  );

  return { protectedText, blocks };
}

function restoreCode(text, blocks) {
  return text.replace(
    /CODEPROTECTED(\d+)END/g,
    (_, index) => blocks[Number(index)] || ""
  );
}

export function cleanMarkdown(text, options = {}) {
  const {
    removeDashes = true,
    cleanSpacing = true,
  } = options;

  if (!text) return "";

  let result = text.replace(/\r\n?/g, "\n");

  // Protect code before modifying text
  const { protectedText, blocks } = protectCode(result);
  result = protectedText;

  if (removeDashes) {
    // Replace em and en dashes without affecting hyphenated words
    result = result.replace(/\s*[—–]\s*/g, ", ");
  }

  if (cleanSpacing) {
    result = result
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/ +([,.!?;:])/g, "$1")
      .trim();
  }

  // Restore original code
  result = restoreCode(result, blocks);

  return result;
}

export function formatContent(text, options = {}) {
  if (!text || !text.trim()) {
    return {
      html: "",
      plainText: "",
    };
  }

  const cleaned = cleanMarkdown(text, options);

  // Convert Markdown into HTML
  const rawHtml = marked.parse(cleaned);

  // Sanitize generated HTML
  const safeHtml = DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: {
      html: true,
    },
    ADD_ATTR: ["target", "rel"],
  });

  return {
    html: safeHtml,
    plainText: htmlToText(safeHtml),
  };
}

function htmlToText(html) {
  if (typeof window === "undefined") {
    return html
      .replace(/<\/(p|h[1-6]|li|tr)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .trim();
  }

  const doc = new DOMParser().parseFromString(
    html,
    "text/html"
  );

  // Preserve bullet list formatting
  doc.querySelectorAll("ul").forEach((list) => {
    list.querySelectorAll(":scope > li").forEach((item) => {
      item.insertAdjacentText("afterbegin", "• ");
    });
  });

  // Preserve numbered lists
  doc.querySelectorAll("ol").forEach((list) => {
    list.querySelectorAll(":scope > li").forEach((item, index) => {
      item.insertAdjacentText("afterbegin", `${index + 1}. `);
    });
  });

  // Preserve code blocks
  doc.querySelectorAll("pre").forEach((block) => {
    block.insertAdjacentText("beforebegin", "\n");
    block.insertAdjacentText("afterend", "\n");
  });

  // Preserve table readability
  doc.querySelectorAll("tr").forEach((row) => {
    row.insertAdjacentText("afterbegin", "\n");
    row.insertAdjacentText("beforeend", "\n");
  });

  return doc.body.innerText.trim();
}

export async function copyRichText(html, plainText) {
  if (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    navigator.clipboard &&
    window.ClipboardItem
  ) {
    const clipboardItem = new ClipboardItem({
      "text/html": new Blob([html], {
        type: "text/html",
      }),

      "text/plain": new Blob([plainText], {
        type: "text/plain",
      }),
    });

    await navigator.clipboard.write([clipboardItem]);
    return;
  }

  await navigator.clipboard.writeText(plainText);
}
