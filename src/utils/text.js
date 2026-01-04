export function normalizeText(s = "") {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(s = "") {
  const t = normalizeText(s);
  if (!t) return [];
  const parts = t.split(" ");
  const stop = new Set([
    "the","and","or","a","an","to","for","of","in","on","with","from","by","is","are","be","this","that","it","as","at"
  ]);
  return parts.filter(p => p.length > 1 && !stop.has(p));
}

export function jaccard(aTokens, bTokens) {
  const A = new Set(aTokens);
  const B = new Set(bTokens);
  if (!A.size && !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = new Set([...A, ...B]).size;
  return union ? inter / union : 0;
}
