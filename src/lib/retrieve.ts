import { entries } from "../data/portfolio.ts";

const STOP = new Set("a an and any are at build built by can did do does for from has have he how i in is it know me my of on or she tell the their they this to use used using was what when where which who with you your".split(" "));

const stem = (w: string) => w.replace(/(ations?|ings?|ers?|ied|ed|ous|ions?|es|s)$/, "");
const tokens = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9+#]+/g) ?? []).filter((w) => !STOP.has(w)).map((w) => (w.length > 4 ? stem(w) : w));

// Long stems also match by prefix, so "async" finds "asynchronous".
const same = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 5 && (a.startsWith(b) || b.startsWith(a)));

const docs = entries.map((e) => ({ ...e, words: tokens(`${e.text} ${e.source}`) }));

/** Best-matching résumé line by TF-IDF, or null when nothing in the résumé is relevant. */
export function retrieve(query: string) {
  const wanted = [...new Set(tokens(query))].map((q) => {
    const hits = docs.filter((d) => d.words.some((w) => same(q, w))).length;
    return { q, weight: hits ? Math.log(1 + docs.length / hits) : 0 };
  });
  let best = { score: 0, index: -1 };
  docs.forEach((d, index) => {
    const matched = wanted.reduce((sum, { q, weight }) => sum + (d.words.some((w) => same(q, w)) ? weight : 0), 0);
    const score = matched / Math.sqrt(d.words.length + 6);
    if (score > best.score) best = { score, index };
  });
  return best.index < 0 ? null : { index: best.index, text: entries[best.index].text, source: entries[best.index].source };
}
