/** "Made for the *phone*" as a list of words and spaces. strong: between stars, so set in the second typeface. */
export function words(text: string): { word: string; strong: boolean }[] {
  return text.split(/(\*[^*]+\*)/).flatMap((part) => {
    const strong = part.length > 2 && part.startsWith("*") && part.endsWith("*");
    return (strong ? part.slice(1, -1) : part)
      .split(/(\s+)/)
      .filter(Boolean)
      .map((word) => (word.trim() ? { word, strong } : { word: " ", strong: false }));
  });
}

/** The same text without the stars. */
export const plain = (text: string) => text.replaceAll("*", "");
