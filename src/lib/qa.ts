const STOP_WORDS = new Set([
  "what", "is", "the", "a", "an", "in", "on", "at", "to", "for", "of",
  "and", "or", "how", "why", "when", "where", "which", "who", "does",
  "do", "can", "could", "would", "should", "will", "are", "was", "were",
  "been", "being", "have", "has", "had", "this", "that", "these", "those",
  "it", "its", "i", "me", "my", "we", "our", "you", "your", "they", "them",
  "about", "from", "with", "tell", "give", "show", "find", "get", "not",
  "but", "also", "just", "than", "then", "there", "here", "very", "much",
  "any", "all", "each", "some", "such", "into", "more", "other", "many",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

export function findAnswer(text: string, question: string): string {
  const lowerQ = question.toLowerCase().trim();

  // Special commands
  if (
    lowerQ.includes("summarize") ||
    lowerQ.includes("summary") ||
    lowerQ === "tldr"
  ) {
    const sentences = splitSentences(text);
    if (sentences.length === 0)
      return "The extracted text is too short to summarize.";
    const summary = sentences.slice(0, Math.min(5, sentences.length));
    return `Here's a summary:\n\n${summary.map((s) => `• ${s}`).join("\n")}`;
  }

  if (lowerQ.includes("how many words") || lowerQ.includes("word count")) {
    const wordCount = text.split(/\s+/).filter((w) => w.length > 0).length;
    return `The extracted text contains approximately ${wordCount} words.`;
  }

  if (
    lowerQ.includes("all text") ||
    lowerQ.includes("full text") ||
    lowerQ.includes("entire text") ||
    lowerQ === "show text"
  ) {
    return text;
  }

  // General Q&A — keyword matching
  const sentences = splitSentences(text);
  if (sentences.length === 0) {
    return "I couldn't extract enough readable text from the image. The image might be unclear or contain very little text.";
  }

  const questionTokens = tokenize(question);

  if (questionTokens.length === 0) {
    const summary = sentences.slice(0, Math.min(3, sentences.length));
    return `Here's what I found in the text:\n\n${summary.map((s) => `• ${s}`).join("\n")}`;
  }

  // Score each sentence by relevance
  const scored = sentences.map((sentence) => {
    const sentenceLower = sentence.toLowerCase();
    let score = 0;

    questionTokens.forEach((token) => {
      if (sentenceLower.includes(token)) score += 3;
      // Crude stemming — match partial prefix
      const stem =
        token.length > 4 ? token.slice(0, -2) : token.slice(0, -1);
      if (stem.length > 2 && sentenceLower.includes(stem)) score += 1;
    });

    // Prefer shorter, focused sentences
    if (sentence.length < 200) score += 0.5;

    return { sentence, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topMatches = scored.filter((s) => s.score > 0).slice(0, 3);

  if (topMatches.length === 0) {
    return "I couldn't find specific information about that in the extracted text. Try rephrasing your question or use different keywords.";
  }

  return `Based on the extracted text:\n\n${topMatches.map((m) => `• ${m.sentence}`).join("\n\n")}`;
}

export function getStats(text: string) {
  const words = text.split(/\s+/).filter((w) => w.length > 0).length;
  const chars = text.length;
  const lines = text.split("\n").filter((l) => l.trim().length > 0).length;
  const sentences = splitSentences(text).length;
  return { words, chars, lines, sentences };
}
