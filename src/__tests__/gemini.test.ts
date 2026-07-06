import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateDJIntro, generateAIPlaylist, generateJourneyOverview } from '../services/gemini';
import { LIBRARY } from '../db/library';

// Mock localStorage for Node environment
const localStorageStore: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => localStorageStore[key] || null),
  setItem: vi.fn((key: string, value: string) => { localStorageStore[key] = value.toString(); }),
  clear: vi.fn(() => {
    for (const key in localStorageStore) {
      delete localStorageStore[key];
    }
  }),
  removeItem: vi.fn((key: string) => { delete localStorageStore[key]; })
};
Object.defineProperty(global, 'localStorage', { value: localStorageMock, writable: true });

describe('Gemini Service Client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should fallback to mock response when API key is missing (generateDJIntro)', async () => {
    const nextTrack = LIBRARY[0]; // Fade Into Violet
    const intro = await generateDJIntro('Likhit', [], nextTrack);
    
    expect(intro).toBeTypeOf('string');
    expect(intro.length).toBeGreaterThan(5);
    // Since it falls back, it should contain Likhit
    expect(intro).toContain('Likhit');
  });

  it('should fallback to mock response when API key is missing (generateAIPlaylist)', async () => {
    const result = await generateAIPlaylist('coding study lofi session', LIBRARY);
    
    expect(result.name).toBe('Flow State Code');
    expect(result.description).toContain('focus');
    expect(result.tracks.length).toBeGreaterThan(0);
    expect(result.tracks[0]).toHaveProperty('title');
  });

  it('should fallback to mock response when API key is missing (generateJourneyOverview)', async () => {
    const overview = await generateJourneyOverview('Relax', [LIBRARY[0], LIBRARY[1]]);
    expect(overview).toBeTypeOf('string');
    expect(overview).toContain('Relax');
  });

  it('should call fetch when API key is present', async () => {
    // Save fake API key
    localStorage.setItem('gemini_api_key', 'fake-api-key');

    // Mock global fetch
    const mockResponse = {
      candidates: [
        {
          content: {
            parts: [
              {
                text: 'This is a mock Gemini API output speech!'
              }
            ]
          }
        }
      ]
    };
    
    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(() => 
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      } as Response)
    );

    const intro = await generateDJIntro('Likhit', [], LIBRARY[0]);
    
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toContain('fake-api-key');
    expect(intro).toBe('This is a mock Gemini API output speech!');
  });
});
