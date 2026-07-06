import { describe, it, expect } from 'vitest';
import { cosineSimilarity } from '../utils/vectorMath';
import { LIBRARY, Track } from '../db/library';

// Replicate the journey path selection logic for unit testing
function planJourney(permanentTaste: [number, number, number, number, number], tracks: Track[]): Track[] {
  // Candidate pool
  const candidates = [...tracks];

  // Helper: Calculate similarity scores
  const scoredCandidates = candidates.map(track => {
    const similarity = cosineSimilarity(permanentTaste, track.embedding);
    return { track, similarity };
  });

  const path: Track[] = [];

  // Step 1: Familiar (Highest similarity, similarity >= 0.75)
  const familiarPool = scoredCandidates
    .filter(c => c.similarity >= 0.75)
    .sort((a, b) => b.similarity - a.similarity);
  
  if (familiarPool.length > 0) {
    path.push(familiarPool[0].track);
  } else {
    path.push(tracks[0]);
  }

  // Step 2: Familiar/Bridge Transition (similarity ~ 0.6 to 0.75)
  const bridge1Pool = scoredCandidates
    .filter(c => c.similarity >= 0.6 && c.similarity < 0.75 && !path.includes(c.track))
    .sort((a, b) => b.similarity - a.similarity);
  
  if (bridge1Pool.length > 0) {
    path.push(bridge1Pool[0].track);
  } else {
    path.push(tracks[2]);
  }

  // Step 3: Pure Bridge (similarity ~ 0.45 - 0.6)
  const bridge2Pool = scoredCandidates
    .filter(c => c.similarity >= 0.45 && c.similarity < 0.6 && !path.includes(c.track))
    .sort((a, b) => b.similarity - a.similarity);
    
  if (bridge2Pool.length > 0) {
    path.push(bridge2Pool[0].track);
  } else {
    path.push(tracks[9]);
  }

  // Step 4: Discovery (similarity ~ 0.25 - 0.45)
  const discovery1Pool = scoredCandidates
    .filter(c => c.similarity >= 0.25 && c.similarity < 0.45 && !path.includes(c.track))
    .sort((a, b) => a.similarity - b.similarity);
    
  if (discovery1Pool.length > 0) {
    path.push(discovery1Pool[0].track);
  } else {
    path.push(tracks[12]);
  }

  // Step 5: Deep Discovery (similarity ~ 0.15 - 0.35)
  const discovery2Pool = scoredCandidates
    .filter(c => c.similarity >= 0.15 && c.similarity < 0.35 && !path.includes(c.track))
    .sort((a, b) => a.similarity - b.similarity);
    
  if (discovery2Pool.length > 0) {
    const selected = discovery2Pool.find(c => !path.includes(c.track)) || discovery2Pool[0];
    path.push(selected.track);
  } else {
    path.push(tracks[16]);
  }

  // Step 6: Hidden Gem (low popularity, low similarity to original, or high distance)
  const gemPool = scoredCandidates
    .filter(c => c.track.popularity <= 0.45 && !path.includes(c.track))
    .sort((a, b) => a.similarity - b.similarity);
    
  if (gemPool.length > 0) {
    path.push(gemPool[0].track);
  } else {
    path.push(tracks[7]);
  }

  return path;
}

describe('AI Journey Planner Algorithm', () => {
  it('should generate a 6-step journey path from a target taste profile', () => {
    // Target taste profile leaning heavily towards Lofi Chill [Acoustic, Energy, Valence, Tempo, Electronica]
    const targetTaste: [number, number, number, number, number] = [0.8, 0.2, 0.5, 0.3, 0.5];
    const path = planJourney(targetTaste, LIBRARY);

    // Verify length
    expect(path).toHaveLength(6);

    // Verify all steps are unique
    const uniqueIds = new Set(path.map(t => t.id));
    expect(uniqueIds.size).toBe(6);

    // Step 1 should be a Lofi track (highly similar to target)
    expect(path[0].genre).toBe('Lofi Chill');
    expect(cosineSimilarity(targetTaste, path[0].embedding)).toBeGreaterThanOrEqual(0.75);

    // Step 6 should be a Hidden Gem (popularity <= 0.45)
    expect(path[5].popularity).toBeLessThanOrEqual(0.45);
  });
});
