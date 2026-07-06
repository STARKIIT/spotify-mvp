export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  audioUrl: string;
  coverUrl: string;
  // 5D Vector Embedding: [Acousticness, Energy, Valence, Tempo, Electronica]
  embedding: [number, number, number, number, number];
  popularity: number; // 0.0 to 1.0 (used to identify "Hidden Gems" if low)
  duration: number; // in seconds
  bpm: number; // beats per minute
  key: string; // musical key (e.g. Camelot notation like 3A, 8B)
}

export const LIBRARY: Track[] = [
  // --- SHOEGAZE / DREAM POP ---
  {
    id: "sg-1",
    title: "Fade Into Violet",
    artist: "Lavender Cloud",
    album: "Nebula Dreams",
    genre: "Shoegaze",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=300&q=80",
    embedding: [0.3, 0.6, 0.3, 0.5, 0.7],
    popularity: 0.85,
    duration: 372,
    bpm: 110,
    key: "3A"
  },
  {
    id: "sg-2",
    title: "Static Echoes",
    artist: "Velvet Distortion",
    album: "Wall of Noise",
    genre: "Shoegaze",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80",
    embedding: [0.1, 0.7, 0.2, 0.6, 0.5],
    popularity: 0.60,
    duration: 423,
    bpm: 118,
    key: "5A"
  },
  {
    id: "sg-3",
    title: "Soft Focus",
    artist: "Hazy Reflections",
    album: "Out of Sight",
    genre: "Dream Pop",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&q=80",
    embedding: [0.4, 0.5, 0.5, 0.45, 0.6],
    popularity: 0.78,
    duration: 344,
    bpm: 96,
    key: "8A"
  },
  {
    id: "sg-4",
    title: "Glissando",
    artist: "Pale Cascade",
    album: "Overcast Sky",
    genre: "Dream Pop",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "https://images.unsplash.com/photo-1464802686167-b939a6910659?w=300&q=80",
    embedding: [0.5, 0.4, 0.4, 0.4, 0.5],
    popularity: 0.35, // Hidden Gem candidate
    duration: 312,
    bpm: 88,
    key: "7A"
  },

  // --- INDIE ROCK ---
  {
    id: "ir-1",
    title: "Starlight Highway",
    artist: "The Submarines",
    album: "Anchor Points",
    genre: "Indie Rock",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverUrl: "https://images.unsplash.com/photo-1487180142328-0c4e37023af5?w=300&q=80",
    embedding: [0.2, 0.8, 0.7, 0.75, 0.3],
    popularity: 0.90,
    duration: 302,
    bpm: 125,
    key: "9A"
  },
  {
    id: "ir-2",
    title: "Electric Rust",
    artist: "Iron Vintage",
    album: "Garage Tape #3",
    genre: "Indie Rock",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    coverUrl: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=300&q=80",
    embedding: [0.15, 0.85, 0.6, 0.8, 0.2],
    popularity: 0.72,
    duration: 288,
    bpm: 132,
    key: "10A"
  },
  {
    id: "ir-3",
    title: "Coastal Breeze",
    artist: "Shorelines",
    album: "Tide Pools",
    genre: "Indie Rock",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    coverUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=80",
    embedding: [0.35, 0.7, 0.8, 0.65, 0.25],
    popularity: 0.81,
    duration: 254,
    bpm: 115,
    key: "11A"
  },
  {
    id: "ir-4",
    title: "Basement Lights",
    artist: "Noisy Neighbors",
    album: "Curfew",
    genre: "Indie Rock",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    coverUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&q=80",
    embedding: [0.1, 0.9, 0.5, 0.85, 0.1],
    popularity: 0.24, // Hidden Gem candidate
    duration: 242,
    bpm: 140,
    key: "12A"
  },

  // --- LOFI CHILL ---
  {
    id: "lf-1",
    title: "Rainy Night Coding",
    artist: "Coffee & Beats",
    album: "Desk Diaries",
    genre: "Lofi Chill",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    coverUrl: "https://images.unsplash.com/photo-1518173946687-a4c8a383392e?w=300&q=80",
    embedding: [0.75, 0.3, 0.5, 0.35, 0.65],
    popularity: 0.94,
    duration: 220,
    bpm: 76,
    key: "6A"
  },
  {
    id: "lf-2",
    title: "Warm Vinyl",
    artist: "Sleepless Nights",
    album: "Dusty Records",
    genre: "Lofi Chill",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    coverUrl: "https://images.unsplash.com/photo-1539628399243-734011af5b83?w=300&q=80",
    embedding: [0.8, 0.25, 0.45, 0.3, 0.5],
    popularity: 0.82,
    duration: 215,
    bpm: 80,
    key: "4B"
  },
  {
    id: "lf-3",
    title: "Coffee Steam",
    artist: "Morning Cup",
    album: "Sunrise Sips",
    genre: "Lofi Chill",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    coverUrl: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=300&q=80",
    embedding: [0.85, 0.2, 0.6, 0.25, 0.4],
    popularity: 0.70,
    duration: 198,
    bpm: 72,
    key: "2A"
  },
  {
    id: "lf-4",
    title: "Off-Beat Train",
    artist: "Passenger Seat",
    album: "Window View",
    genre: "Lofi Chill",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
    coverUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&q=80",
    embedding: [0.7, 0.35, 0.4, 0.4, 0.55],
    popularity: 0.42, // Hidden Gem candidate
    duration: 205,
    bpm: 84,
    key: "1B"
  },

  // --- TECHNO / ELECTRONIC ---
  {
    id: "tc-1",
    title: "Pulse Horizon",
    artist: "Neon Horizon",
    album: "Grid Runner",
    genre: "Techno",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&q=80",
    embedding: [0.02, 0.95, 0.6, 0.8, 0.98],
    popularity: 0.89,
    duration: 380,
    bpm: 128,
    key: "9B"
  },
  {
    id: "tc-2",
    title: "Laser Grid",
    artist: "Data Stream",
    album: "Fiber Optic",
    genre: "Techno",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
    coverUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80",
    embedding: [0.05, 0.9, 0.5, 0.82, 0.95],
    popularity: 0.68,
    duration: 360,
    bpm: 126,
    key: "10B"
  },
  {
    id: "tc-3",
    title: "Subwoofer Therapy",
    artist: "Low End Theory",
    album: "Vibrations",
    genre: "Techno",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
    coverUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300&q=80",
    embedding: [0.0, 0.92, 0.4, 0.78, 0.96],
    popularity: 0.74,
    duration: 410,
    bpm: 130,
    key: "8B"
  },
  {
    id: "tc-4",
    title: "Glitch in the Code",
    artist: "Null Pointer Exception",
    album: "Core Dump",
    genre: "Techno",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3",
    coverUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&q=80",
    embedding: [0.01, 0.88, 0.3, 0.85, 0.99],
    popularity: 0.28, // Hidden Gem candidate
    duration: 322,
    bpm: 127,
    key: "11B"
  },

  // --- AMBIENT / FOCUS ---
  {
    id: "ab-1",
    title: "Deep Focus Space",
    artist: "Astral Sound",
    album: "Infinite Sleep",
    genre: "Ambient",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&q=80",
    embedding: [0.9, 0.1, 0.3, 0.15, 0.8],
    popularity: 0.87,
    duration: 480,
    bpm: 65,
    key: "12B"
  },
  {
    id: "ab-2",
    title: "Weightless Gravity",
    artist: "Drifting Plucks",
    album: "Solar Wind",
    genre: "Ambient",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=300&q=80",
    embedding: [0.95, 0.08, 0.4, 0.1, 0.75],
    popularity: 0.79,
    duration: 512,
    bpm: 60,
    key: "3B"
  },
  {
    id: "ab-3",
    title: "Forest Raindrop",
    artist: "Nature Synthesis",
    album: "Biophilia",
    genre: "Ambient",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=300&q=80",
    embedding: [0.98, 0.05, 0.5, 0.05, 0.3],
    popularity: 0.83,
    duration: 388,
    bpm: 55,
    key: "4A"
  },
  {
    id: "ab-4",
    title: "Singing Bowls",
    artist: "Temple Bowls",
    album: "Reiki Lounge",
    genre: "Ambient",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=300&q=80",
    embedding: [0.99, 0.02, 0.35, 0.02, 0.1],
    popularity: 0.30, // Hidden Gem candidate
    duration: 440,
    bpm: 50,
    key: "5B"
  },

  // --- JAZZ ---
  {
    id: "jz-1",
    title: "Midnight Improvisation",
    artist: "Blue Note Quartet",
    album: "Dime a Dozen",
    genre: "Jazz",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=300&q=80",
    embedding: [0.8, 0.4, 0.6, 0.5, 0.15],
    popularity: 0.86,
    duration: 290,
    bpm: 115,
    key: "6B"
  },
  {
    id: "jz-2",
    title: "Smoke & Brass",
    artist: "Miles Ahead Duo",
    album: "Late Night Stand",
    genre: "Jazz",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    coverUrl: "https://images.unsplash.com/photo-1486591978090-58e619d37fe7?w=300&q=80",
    embedding: [0.75, 0.45, 0.55, 0.55, 0.1],
    popularity: 0.65,
    duration: 310,
    bpm: 105,
    key: "7B"
  },
  {
    id: "jz-3",
    title: "Autumn Leaves In Tokyo",
    artist: "Tokyo Trio",
    album: "Nippon Jazz Sessions",
    genre: "Jazz",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    coverUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=300&q=80",
    embedding: [0.85, 0.35, 0.62, 0.48, 0.05],
    popularity: 0.77,
    duration: 275,
    bpm: 95,
    key: "8A"
  },
  {
    id: "jz-4",
    title: "Rainy Cafe Piano",
    artist: "Osaka Session Group",
    album: "Quiet Corner",
    genre: "Jazz",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    coverUrl: "https://images.unsplash.com/photo-1554151228-14d9def656e4?w=300&q=80",
    embedding: [0.92, 0.28, 0.5, 0.38, 0.02],
    popularity: 0.39, // Hidden Gem candidate
    duration: 245,
    bpm: 88,
    key: "2B"
  },

  // --- HIP HOP / BEATS ---
  {
    id: "hh-1",
    title: "Concrete Jungle",
    artist: "MC Streetwise",
    album: "The Heights",
    genre: "Hip Hop",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80",
    embedding: [0.2, 0.82, 0.65, 0.65, 0.6],
    popularity: 0.92,
    duration: 232,
    bpm: 92,
    key: "1A"
  },
  {
    id: "hh-2",
    title: "Boom Bap Rewind",
    artist: "Classic Vinyl MC",
    album: "Crates & Breaks",
    genre: "Hip Hop",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    coverUrl: "https://images.unsplash.com/photo-1484755560693-a4074577af3a?w=300&q=80",
    embedding: [0.35, 0.76, 0.7, 0.6, 0.45],
    popularity: 0.71,
    duration: 250,
    bpm: 88,
    key: "2A"
  },
  {
    id: "hh-3",
    title: "Midnight Skyline",
    artist: "Beat Architect",
    album: "Rooftop Views",
    genre: "Hip Hop",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    coverUrl: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=300&q=80",
    embedding: [0.15, 0.8, 0.55, 0.7, 0.75],
    popularity: 0.75,
    duration: 218,
    bpm: 95,
    key: "3A"
  },
  {
    id: "hh-4",
    title: "Lost Freestyle",
    artist: "Underground Lyricist",
    album: "Mixtape Vol. 9",
    genre: "Hip Hop",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
    coverUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&q=80",
    embedding: [0.22, 0.78, 0.5, 0.68, 0.5],
    popularity: 0.18, // Hidden Gem candidate
    duration: 202,
    bpm: 90,
    key: "4A"
  }
];
