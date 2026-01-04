/**
 * Optional local embeddings (no external API).
 * If you want embeddings, install:
 *   npm i @xenova/transformers
 * and set USE_LOCAL_EMBEDDINGS=true in backend .env
 *
 * This loads a small sentence embedding model and returns a float array.
 */
let _pipeline = null;
let _ok = null;

async function loadPipeline() {
  if (_ok === false) return null;
  if (_pipeline) return _pipeline;

  try {
    const { pipeline } = await import("@xenova/transformers");
    // feature-extraction works for embeddings
    _pipeline = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    _ok = true;
    return _pipeline;
  } catch (e) {
    _ok = false;
    return null;
  }
}

export async function embedText(text) {
  const enabled = String(process.env.USE_LOCAL_EMBEDDINGS || "false").toLowerCase() === "true";
  if (!enabled) return [];

  const pipe = await loadPipeline();
  if (!pipe) return [];

  const out = await pipe(text, { pooling: "mean", normalize: true });
  // out is usually a tensor-like structure; convert to plain array
  const arr = Array.from(out.data);
  return arr;
}

export function cosine(a, b) {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
}
