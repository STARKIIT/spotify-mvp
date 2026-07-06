export type Vector = [number, number, number, number, number];

/**
 * Calculates the dot product of two 5D vectors
 */
export function dotProduct(v1: Vector, v2: Vector): number {
  return v1.reduce((sum, val, idx) => sum + val * v2[idx], 0);
}

/**
 * Calculates the magnitude (Euclidean norm) of a vector
 */
export function magnitude(v: Vector): number {
  return Math.sqrt(v.reduce((sum, val) => sum + val * val, 0));
}

/**
 * Calculates the cosine similarity between two 5D vectors.
 * Returns a value between -1.0 and 1.0 (typically 0.0 to 1.0 for positive-only features).
 */
export function cosineSimilarity(v1: Vector, v2: Vector): number {
  const mag1 = magnitude(v1);
  const mag2 = magnitude(v2);
  if (mag1 === 0 || mag2 === 0) return 0;
  return dotProduct(v1, v2) / (mag1 * mag2);
}

/**
 * Adds two vectors with a multiplier weight: v1 + v2 * weight.
 * Caps results between 0.0 and 1.0 to keep features normalized.
 */
export function updateVector(
  base: Vector,
  adjust: Vector,
  weight: number
): Vector {
  return base.map((val, idx) => {
    const newVal = val + adjust[idx] * weight;
    return Math.max(0, Math.min(1, newVal)); // Bound between 0 and 1
  }) as Vector;
}
