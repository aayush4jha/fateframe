// Derive a deterministic string seed from a captured selfie.
//
// This is a perceptual hash (dHash), not biometric analysis. It does NOT
// infer anything about the person — it just reduces the image to an 8x8
// grayscale brightness pattern and compares adjacent cells. Two scans of the
// same person in similar lighting produce the same hash, so the same user
// consistently gets the same archetype.
//
// The hash is 56 bits of entropy (8 rows × 7 comparisons per row), far more
// than enough to distribute across 32 archetypes with no collisions in
// practice.

export function computeFaceSeedFromCanvas(source: HTMLCanvasElement): string {
  const w = 8;
  const h = 8;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return crypto.randomUUID();
  ctx.drawImage(source, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const grays: number[] = new Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    grays[p] = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) | 0;
  }
  let hash = "";
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w - 1; x++) {
      hash += grays[y * w + x] > grays[y * w + x + 1] ? "1" : "0";
    }
  }
  return hash;
}
