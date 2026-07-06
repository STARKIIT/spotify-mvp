import { Track } from '../db/library';

// Helper to get API Key from localStorage
const getApiKey = (): string | null => {
  return localStorage.getItem('gemini_api_key');
};

/**
 * Calls the Gemini API with the given prompt.
 * Falls back to mock responses if no API key is set.
 */
async function callGemini(prompt: string, jsonMode: boolean = false): Promise<string> {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error('API_KEY_MISSING');
  }

  const model = 'gemini-1.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
        responseMimeType: jsonMode ? "application/json" : "text/plain"
      }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("Gemini API Error details:", errorData);
    throw new Error(`GEMINI_API_ERROR: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('EMPTY_GEMINI_RESPONSE');
  }

  return text;
}

// --- MOCK FALLBACK DATA GENERATORS ---

function getMockDJIntro(userName: string, nextTrack: { title: string; artist: string; genre: string }): string {
  const intros = [
    `Alright, ${userName}, hope you're having a good one. Up next, we're diving into some cool ${nextTrack.genre} vibes. Here is "${nextTrack.title}" by ${nextTrack.artist}. Let it ride.`,
    `Hey ${userName}, let's keep the energy flowing. Got a smooth ${nextTrack.genre} transition lined up for you next. Turn it up for "${nextTrack.title}" from ${nextTrack.artist}.`,
    `Xavier here, your AI DJ. Up next, ${userName}, is a track that's been making waves in the ${nextTrack.genre} space. Let's get into "${nextTrack.title}" by the talented ${nextTrack.artist}. Enjoy.`,
    `Next up, ${userName}, we're changing gears slightly, moving into some ${nextTrack.genre} sounds. Here's a favorite, "${nextTrack.title}" by ${nextTrack.artist}. Check this out.`
  ];
  return intros[Math.floor(Math.random() * intros.length)];
}

function getMockPlaylist(promptText: string, availableTracks: Track[]): { name: string; description: string; trackIds: string[] } {
  // Simple heuristic matching for lofi, ambient, energetic, shoegaze, etc.
  const lowerPrompt = promptText.toLowerCase();
  let selectedTracks: Track[] = [];

  if (lowerPrompt.includes('code') || lowerPrompt.includes('work') || lowerPrompt.includes('study') || lowerPrompt.includes('focus')) {
    // Focus/Lofi/Ambient
    selectedTracks = availableTracks.filter(t => t.genre === 'Lofi Chill' || t.genre === 'Ambient').slice(0, 6);
  } else if (lowerPrompt.includes('run') || lowerPrompt.includes('workout') || lowerPrompt.includes('gym') || lowerPrompt.includes('energy') || lowerPrompt.includes('hype')) {
    // High energy (Techno, Rock)
    selectedTracks = availableTracks.filter(t => t.genre === 'Techno' || t.genre === 'Indie Rock').slice(0, 6);
  } else if (lowerPrompt.includes('sad') || lowerPrompt.includes('rainy') || lowerPrompt.includes('chill') || lowerPrompt.includes('night')) {
    // Melancholy (Shoegaze, Dream Pop, Jazz)
    selectedTracks = availableTracks.filter(t => t.genre === 'Shoegaze' || t.genre === 'Dream Pop' || t.genre === 'Jazz').slice(0, 6);
  } else {
    // Random selection
    selectedTracks = [...availableTracks].sort(() => 0.5 - Math.random()).slice(0, 6);
  }

  // Ensure we have at least 4 tracks
  if (selectedTracks.length < 4) {
    selectedTracks = availableTracks.slice(0, 5);
  }

  // Generate name
  let name = "AI Generated Mix";
  let description = `A custom playlist generated for your request: "${promptText}".`;

  if (lowerPrompt.includes('code') || lowerPrompt.includes('study')) {
    name = "Flow State Code";
    description = "A smooth instrumental mix curated to lock you into focus and keep the syntax flowing.";
  } else if (lowerPrompt.includes('run') || lowerPrompt.includes('workout')) {
    name = "High Velocity Pulse";
    description = "Aggressive beats and heavy synth-lines to drive your heart rate and smash your personal records.";
  } else if (lowerPrompt.includes('rainy') || lowerPrompt.includes('night')) {
    name = "Raindrops on Glass";
    description = "Warm vinyl clicks, soft brass improvisations, and nostalgic dreampop keys for winding down.";
  }

  return {
    name,
    description,
    trackIds: selectedTracks.map(t => t.id)
  };
}

function getMockJourneyOverview(intent: string, path: Track[]): string {
  return `This journey blends your ${intent} intent. We're starting off with familiar chords in "${path[0]?.title}", transitioning through "${path[2]?.title}" before introducing you to the hidden masterpiece: "${path[path.length - 1]?.title}". Enjoy the bridge.`;
}


// --- PUBLIC SERVICE METHODS ---

/**
 * Generates AI DJ speech script.
 */
export async function generateDJIntro(
  userName: string,
  history: Track[],
  nextTrack: Track
): Promise<string> {
  const historyStr = history.slice(0, 3).map(t => `"${t.title}" by ${t.artist} (${t.genre})`).join(', ');
  
  const prompt = `You are Xavier, the AI DJ for Spotify. The user's name is ${userName}.
They recently listened to these songs: [${historyStr}].
The next song to play is "${nextTrack.title}" by ${nextTrack.artist} (genre: ${nextTrack.genre}, album: ${nextTrack.album}).

Write a cool, engaging, extremely short radio DJ transition intro (under 30 words) that welcomes the user, remarks on their recent listening history, and smoothly introduces this next song.
Speak in a friendly, conversational, late-night radio host tone.
Write ONLY the spoken words. Do not include quotes, brackets, or speaker tags like "Xavier:" or "DJ:".`;

  try {
    return await callGemini(prompt);
  } catch (err) {
    console.log("Gemini API bypassed or failed, using mock DJ script.");
    return getMockDJIntro(userName, nextTrack);
  }
}

/**
 * Generates an AI Playlist from a prompt.
 */
export async function generateAIPlaylist(
  promptText: string,
  availableTracks: Track[]
): Promise<{ name: string; description: string; tracks: Track[] }> {
  
  const trackSchema = availableTracks.map(t => ({
    id: t.id,
    title: t.title,
    artist: t.artist,
    genre: t.genre,
    album: t.album,
    popularity: t.popularity
  }));

  const prompt = `You are a music curator creating a playlist for a user's prompt: "${promptText}".
Choose the best 5 to 7 songs from this available catalog:
${JSON.stringify(trackSchema)}

Respond with a JSON object that matches this structure:
{
  "name": "Creative, short name matching the prompt vibe",
  "description": "An engaging, 1-2 sentence description explaining why these songs fit the theme",
  "trackIds": ["id1", "id2", ...]
}

Return ONLY this JSON object. Do not wrap in markdown code blocks like \`\`\`json. Do not write any conversational text before or after the JSON.`;

  try {
    const responseText = await callGemini(prompt, true);
    // Parse response
    const jsonStr = responseText.trim().replace(/^```json/, '').replace(/```$/, '').trim();
    const data = JSON.parse(jsonStr);
    
    const matchedTracks = (data.trackIds as string[])
      .map(id => availableTracks.find(t => t.id === id))
      .filter((t): t is Track => !!t);

    return {
      name: data.name || "Custom AI Mix",
      description: data.description || `Custom curation for: "${promptText}"`,
      tracks: matchedTracks.length > 0 ? matchedTracks : availableTracks.slice(0, 5)
    };
  } catch (err) {
    console.log("Gemini API bypassed or failed, using mock playlist generator.");
    const mock = getMockPlaylist(promptText, availableTracks);
    const matchedTracks = mock.trackIds
      .map(id => availableTracks.find(t => t.id === id))
      .filter((t): t is Track => !!t);
      
    return {
      name: mock.name,
      description: mock.description,
      tracks: matchedTracks
    };
  }
}

/**
 * Generates a short description/overview of the AI Journey.
 */
export async function generateJourneyOverview(
  intent: string,
  path: Track[]
): Promise<string> {
  const pathStr = path.map(t => `"${t.title}" (${t.genre})`).join(' -> ');
  const prompt = `Write a short, poetic, late-night radio style description (under 30 words) summarizing a musical journey designed for: "${intent}".
The track path is: [${pathStr}].
Explain briefly how we transition from their familiar style into the hidden gem discovery at the end.
Write ONLY the description. No quotes or speaker labels.`;

  try {
    return await callGemini(prompt);
  } catch (err) {
    return getMockJourneyOverview(intent, path);
  }
}
