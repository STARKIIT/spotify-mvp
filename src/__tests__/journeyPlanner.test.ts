import { describe, it, expect } from 'vitest';
import { LIBRARY } from '../db/library';
import { cosineSimilarity } from '../utils/vectorMath';

describe('Explore Mode Recommendations & Catalog Integrity', () => {
  
  it('should verify all tracks in the database contain valid BPM and Key values', () => {
    LIBRARY.forEach(track => {
      // Assert BPM is a realistic number
      expect(track.bpm).toBeGreaterThanOrEqual(45);
      expect(track.bpm).toBeLessThanOrEqual(160);

      // Assert Camelot Key notation is valid (e.g. "3A", "10B", "12A")
      expect(track.key).toMatch(/^(?:[1-9]|1[0-2])[AB]$/);
    });
  });

  it('should score tracks by similarity and sort correctly for Explore Mode recommendations', () => {
    // Starting taste vector leaning heavily Lofi Chill [0.8, 0.25, 0.45, 0.3, 0.5]
    const testTaste: [number, number, number, number, number] = [0.8, 0.25, 0.45, 0.3, 0.5];

    const scored = LIBRARY.map(track => ({
      track,
      sim: cosineSimilarity(testTaste, track.embedding)
    })).sort((a, b) => b.sim - a.sim);

    // The top recommendation should be a Lofi track
    expect(scored[0].track.genre).toBe('Lofi Chill');

    // Similarity score should be decreasing
    for (let i = 0; i < scored.length - 1; i++) {
      expect(scored[i].sim).toBeGreaterThanOrEqual(scored[i + 1].sim);
    }
  });

  it('should dynamically partition recommendations into Explore bands based on similarity score', () => {
    // Leaning heavily on pure acousticness to create distinct similar, bridge, and distant songs
    const testTaste: [number, number, number, number, number] = [1.0, 0.0, 0.0, 0.0, 0.0];

    const familiar: typeof LIBRARY = [];
    const bridge: typeof LIBRARY = [];
    const discovery: typeof LIBRARY = [];

    LIBRARY.forEach(track => {
      const sim = cosineSimilarity(testTaste, track.embedding);
      if (sim >= 0.75) {
        familiar.push(track);
      } else if (sim >= 0.45) {
        bridge.push(track);
      } else {
        discovery.push(track);
      }
    });

    // Make sure we have songs in all bands
    expect(familiar.length).toBeGreaterThan(0);
    expect(bridge.length).toBeGreaterThan(0);
    expect(discovery.length).toBeGreaterThan(0);
  });
});
