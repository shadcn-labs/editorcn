export interface Faq {
  answer: string;
  question: string;
}

const toPlainText = (markdown: string) =>
  markdown
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replaceAll(/`([^`]*)`/g, "$1")
    .replaceAll(/(\*\*|\*)(\S[^*]*?)\1/g, "$2")
    .replaceAll(/\s+/g, " ")
    .trim();

export const extractFaqs = (markdown: string): Faq[] => {
  const faqs: Faq[] = [];
  let inSection = false;
  let current: { question: string; lines: string[] } | null = null;

  const flush = () => {
    if (current) {
      const answer = toPlainText(current.lines.join(" "));
      if (answer) {
        faqs.push({ answer, question: toPlainText(current.question) });
      }
    }
    current = null;
  };

  for (const line of markdown.split("\n")) {
    if (/^##\s+FAQ\s*$/.test(line)) {
      inSection = true;
      continue;
    }
    if (!inSection) {
      continue;
    }
    if (/^##\s/.test(line)) {
      break;
    }
    const question = /^###\s+(.+)$/.exec(line);
    if (question) {
      flush();
      current = { lines: [], question: question[1] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  flush();

  return faqs;
};
