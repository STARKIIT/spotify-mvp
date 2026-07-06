import { describe, it, expect } from 'vitest';
import { updateVector } from '../utils/vectorMath';
import { LIBRARY, Track } from '../db/library';

// Replicate RL feedback weight calculation
function applyFeedback(
  currentTaste: [number, number, number, number, number],
  track: Track,
  signal: 'skip' | 'complete' | 'replay' | 'like'
): [number, number, number, number, number] {
  let weight = 0;
  switch (signal) {
    case 'skip':
      weight = -0.2;
      break;
    case 'complete':
      weight = 0.1;
      break;
    case 'replay':
      weight = 0.25;
      break;
    case 'like':
      weight = 0.35;
      break;
  }
  return updateVector(currentTaste, track.embedding, weight);
}

describe('Reinforcement Learning Feedback Loop', () => {
  const initialTaste: [number, number, number, number, number] = [0.5, 0.5, 0.5, 0.5, 0.5];
  const energeticTechnoTrack = LIBRARY.find(t => t.genre === 'Techno') || LIBRARY[12]; // Pulse Horizon (energy: 0.95, electronica: 0.98)

  it('should apply negative reward on skip and shift taste away from song features', () => {
    const updatedTaste = applyFeedback(initialTaste, energeticTechnoTrack, 'skip');

    // Energy: 0.5 - 0.2 * 0.95 = 0.31
    // Electronica: 0.5 - 0.2 * 0.98 = 0.304
    expect(updatedTaste[1]).toBeCloseTo(0.31);
    expect(updatedTaste[4]).toBeCloseTo(0.304);
  });

  it('should apply positive reward on complete listen and reinforce features', () => {
    const updatedTaste = applyFeedback(initialTaste, energeticTechnoTrack, 'complete');

    // Energy: 0.5 + 0.1 * 0.95 = 0.595
    // Electronica: 0.5 + 0.1 * 0.98 = 0.598
    expect(updatedTaste[1]).toBeCloseTo(0.595);
    expect(updatedTaste[4]).toBeCloseTo(0.598);
  });

  it('should apply strong positive reward on replay', () => {
    const updatedTaste = applyFeedback(initialTaste, energeticTechnoTrack, 'replay');

    // Energy: 0.5 + 0.25 * 0.95 = 0.7375
    // Electronica: 0.5 + 0.25 * 0.98 = 0.745
    expect(updatedTaste[1]).toBeCloseTo(0.7375);
    expect(updatedTaste[4]).toBeCloseTo(0.745);
  });

  it('should bound all vector features between 0.0 and 1.0', () => {
    // If we repeatedly like or skip extreme tracks, features should cap
    let taste = [...initialTaste] as [number, number, number, number, number];
    
    // Skip energetic techno 4 times
    for (let i = 0; i < 4; i++) {
      taste = applyFeedback(taste, energeticTechnoTrack, 'skip');
    }

    // Energy and Electronica should hit 0.0 limit
    expect(taste[1]).toBe(0);
    expect(taste[4]).toBe(0);

    // Replay 6 times
    for (let i = 0; i < 6; i++) {
      taste = applyFeedback(taste, energeticTechnoTrack, 'replay');
    }

    // Energy and Electronica should hit 1.0 ceiling
    expect(taste[1]).toBe(1);
    expect(taste[4]).toBe(1);
  });
});
