import { describe, it, expect } from 'vitest';
import { cosineSimilarity, dotProduct, magnitude, updateVector } from '../utils/vectorMath';

describe('Vector Math Utilities', () => {
  it('should calculate dot product correctly', () => {
    expect(dotProduct([1, 2, 3, 4, 5], [2, 0, 1, -1, 3])).toBe(2 + 0 + 3 - 4 + 15); // 16
    expect(dotProduct([0.5, 0.5, 0.5, 0, 0], [1, 1, 1, 1, 1])).toBe(1.5);
  });

  it('should calculate magnitude correctly', () => {
    expect(magnitude([3, 4, 0, 0, 0])).toBe(5); // sqrt(9 + 16)
    expect(magnitude([0, 0, 0, 0, 0])).toBe(0);
  });

  it('should calculate cosine similarity correctly', () => {
    // Identical directions
    expect(cosineSimilarity([1, 0, 0, 0, 0], [2, 0, 0, 0, 0])).toBeCloseTo(1.0);
    
    // Orthogonal vectors
    expect(cosineSimilarity([1, 0, 0, 0, 0], [0, 1, 0, 0, 0])).toBeCloseTo(0.0);
    
    // Opposite directions (should handle negative cases though our embeddings are mostly positive)
    expect(cosineSimilarity([1, 1, 1, 1, 1], [-1, -1, -1, -1, -1])).toBeCloseTo(-1.0);
    
    // Check zero vectors
    expect(cosineSimilarity([0, 0, 0, 0, 0], [1, 1, 1, 1, 1])).toBe(0);
  });

  it('should update vector and cap values between 0.0 and 1.0', () => {
    const base = [0.5, 0.5, 0.5, 0.5, 0.5] as [number, number, number, number, number];
    const adjust = [1.0, -1.0, 0.5, -2.0, 0.0] as [number, number, number, number, number];
    
    const result = updateVector(base, adjust, 0.2); // [0.5 + 0.2, 0.5 - 0.2, 0.5 + 0.1, 0.5 - 0.4, 0.5]
    
    expect(result[0]).toBeCloseTo(0.7);
    expect(result[1]).toBeCloseTo(0.3);
    expect(result[2]).toBeCloseTo(0.6);
    expect(result[3]).toBeCloseTo(0.1);
    expect(result[4]).toBeCloseTo(0.5);

    // Test capping
    const cappedResult = updateVector(base, adjust, 1.0); // [0.5 + 1.0 (cap at 1.0), 0.5 - 1.0 (cap at 0.0), 0.5 + 0.5, 0.5 - 2.0 (cap at 0.0), 0.5]
    expect(cappedResult[0]).toBe(1.0);
    expect(cappedResult[1]).toBe(0.0);
    expect(cappedResult[2]).toBe(1.0);
    expect(cappedResult[3]).toBe(0.0);
    expect(cappedResult[4]).toBe(0.5);
  });
});
