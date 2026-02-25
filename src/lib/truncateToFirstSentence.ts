export function truncateToFirstSentence(text: string): string {
  const match = text.match(/^(.*?[.!?])(?:\s|$)/);
  return match ? match[1] : text;
}
