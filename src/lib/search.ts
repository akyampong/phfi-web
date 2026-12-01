import "server-only";
import type { ArticleSummary } from "@/lib/article-types";
import { getArticles, summarise } from "@/lib/articles";
import { getCatalogue } from "@/lib/watch";
import type { Message, Series } from "@/lib/watch-types";

export type SearchResults = {
  series: Series[];
  messages: Message[];
  articles: ArticleSummary[];
};

/** Lower case, without accents or punctuation: "Don’t" and "dont" match. */
function normalise(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** The words of a search, normalised, without repeats. */
export function searchWords(query: string): string[] {
  return [...new Set(normalise(query).split(" ").filter(Boolean))];
}

type Field = { text: string; weight: number };

/**
 * How well something matches: every word of the search has to appear in it somewhere (as the
 * start of a word), and words found in the title count for more than words found further in.
 * 0 when it doesn't match.
 */
function score(fields: Field[], words: string[], phrase: string): number {
  const prepared = fields.map((f) => ({ text: ` ${normalise(f.text)}`, weight: f.weight }));
  let total = 0;
  for (const word of words) {
    let best = 0;
    for (const field of prepared) if (field.text.includes(` ${word}`)) best = Math.max(best, field.weight);
    if (best === 0) return 0;
    total += best;
  }
  // The whole search, as typed, in the title
  if (words.length > 1 && prepared[0].text.includes(` ${phrase}`)) total += 5;
  return total;
}

function rank<T>(items: T[], fields: (item: T) => Field[], words: string[]): T[] {
  const phrase = words.join(" ");
  return items
    .map((item, i) => ({ item, i, score: score(fields(item), words, phrase) }))
    .filter((r) => r.score > 0)
    // Best match first; equally good ones stay newest first, as they came
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((r) => r.item);
}

/** Series, messages and articles that match the search, best first. */
export async function search(query: string): Promise<SearchResults> {
  const words = searchWords(query);
  if (words.length === 0) return { series: [], messages: [], articles: [] };
  const [catalogue, articles] = await Promise.all([getCatalogue(), getArticles()]);

  return {
    series: rank(catalogue.series, (s) => [{ text: s.title, weight: 3 }, { text: s.description, weight: 1 }], words),
    messages: rank(
      catalogue.messages,
      (m) => [
        { text: m.title, weight: 3 },
        { text: [m.series?.title, m.speaker, m.scripture?.reference, m.meeting].filter(Boolean).join(" "), weight: 2 },
        { text: m.summary, weight: 1 },
        { text: m.description.join(" "), weight: 0.5 },
      ],
      words,
    ),
    articles: rank(
      articles.map(summarise),
      (a) => [
        { text: a.title, weight: 3 },
        { text: [...a.topics.map((t) => t.name), a.author, a.scripture?.reference].filter(Boolean).join(" "), weight: 2 },
        { text: a.summary, weight: 1 },
      ],
      words,
    ),
  };
}
