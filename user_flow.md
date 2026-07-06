# User Flow & Feature Specifications: Spotify AI-Discovery MVP

This document details the user experience (UX) flows, screen transitions, and feature definitions for the **Spotify AI-Discovery MVP**. It explains the core product design hypothesis and maps out the exact steps a user takes to interact with each AI-powered system.

---

## 1. The Core Product Concept

Traditional recommendation algorithms suffer from the **"Filter Bubble" problem**: they repeatedly recommend music similar to what you already like, trapping you in a closed feedback loop. If you want to explore something new, your options are:
- Try a completely random playlist (which feels jarring and out-of-context).
- Manually search and click (which requires significant effort).
- Play tracks that "pollute" your permanent recommendations (ruining your future Daily Mixes).

### Our Solutions:
1. **AI Journey (Structured Bridging)**: Instead of throwing random music at you, the app builds a gradual **bridge** of tracks (e.g., from *Acoustic Folk* ➜ *Dream Pop* ➜ *Ambient Electronic* ➜ *Techno*). This transition feels natural and guided.
2. **Temporary Discovery Space**: While on a Journey, skips and replays only affect your **temporary session profile**. Your permanent algorithm taste profile remains pristine and unaffected until you explicitly choose to graduate your discoveries.
3. **Visual Explanation**: Badges (`Familiar`, `Bridge`, `Discovery`, `Hidden Gem`) label each track in the player, showing exactly *why* a song is playing and what role it serves in your journey.

---

## 2. User Flow Maps

```mermaid
graph TD
    %% Entry Point
    Start([User opens App]) --> MobileFrame[Mobile App Viewport]
    
    %% Tab Navigation
    MobileFrame --> Tabs{Select Navigation Tab}
    
    %% Flow A: AI DJ
    Tabs -->|Home Tab| Home[Home Dashboard]
    Home -->|Click DJ Card| AIDJ[AI DJ Overlay]
    AIDJ -->|Pulsing Green Orb| Speech[Voice Intro Plays]
    Speech -->|Skip or Speech Ends| Player[Music Player Opens]
    
    %% Flow B: AI Playlist
    Tabs -->|Library Tab| Library[Library Dashboard]
    Library -->|Click '+' Button| PromptModal[AI Playlist Modal]
    PromptModal -->|Type Prompt / Click Tag| GenPlaylist[Gemini curates tracks]
    GenPlaylist -->|Click Save| SavedPlaylist[Listed in Playlists Tab]
    
    %% Flow C: AI Journey
    Tabs -->|AI Journey Tab| JourneySetup[Journey Configuration Page]
    JourneySetup -->|Configure Intent & Exploration| StartJourney[Click Generate Journey]
    StartJourney -->|Renders 6-Step Map| SubwayMap[Interactive Subway Route Path]
    SubwayMap -->|Click Node 1| Player
    
    %% Player Interaction
    Player -->|Maximize Player| FullPlayer[Full Screen Music Player]
    FullPlayer -->|Click Bar Chart Icon| AIDebug[RL Recommender Console]
    
    %% RL loop
    AIDebug -->|Skip <15s / Replay / Complete| RLUpdates[Temporary Taste Vector Shifts]
    RLUpdates -->|Click Merge Taste| Graduation[Confetti Animation: Merged to Permanent]
    
    %% History logging
    RLUpdates -->|Automatic Log| History[Discovery History Tab in Library]
```

---

## 3. Screen-by-Screen Detailed Flows

### Flow A: The AI DJ (Xavier)
This flow replicates and enhances the Spotify AI DJ experience by writing personalized scripts in real-time and reading them out loud.

1. **Activation**: The user taps the **AI DJ Card** on the Home screen.
2. **Analysis Overlay**: A full-black screen slides up. In the center, a **gradient green orb** pulses slowly. The caption reads *"Analyzing your taste profile..."*
3. **Prompting Gemini**: The app fetches your recent history (e.g. *"Warm Vinyl"*, *"Coastal Breeze"*) and the next target track to be played (e.g. *"Fade Into Violet"*).
4. **Speech Playback**: Xavier's intro script streams onto the screen as subtitles. The browser's speech synthesizer begins reading the text in a smooth, radio host voice. The green orb pulses in sync with the audio.
5. **Transition to Music**: 
   - Once the speech naturally ends (or the user clicks **Skip Intro**), the speech cancels immediately.
   - The screen slides down, returning to the Home page.
   - The now-playing player slides up from the bottom, and the music track begins streaming.

---

### Flow B: AI Playlist Prompt Generator
This flow allows users to create themed playlists using simple conversational prompts.

1. **Trigger**: The user goes to the **Library** page and taps the **`+` icon** in the top right.
2. **Vibe Input**: A fullscreen modal slide-up shows:
   - A text area to write a prompt.
   - Interactive quick-start tags (e.g. `🧘 Flow State Code`, `⚡ Workout Hype`, `🌧️ Rainy Evening`).
3. **Curation**: The user clicks **Generate Playlist**. A loader animates. The app sends the prompt along with the track list database to the Gemini client.
4. **Preview**: Gemini selects 5-7 songs, drafts a creative title (e.g. *"Flow State Code"*), and writes an explanation. The preview shows the album covers in a list.
5. **Save & Persistent Sync**:
   - The user clicks **Save to Library**.
   - The modal closes. The new playlist is added to the active playlists list.
   - The user is automatically redirected to the playlist's detail view, where they can click **Play Playlist** to queue up the tracks.

---

### Flow C: The AI Discovery Journey (MVP Core)
The primary flow showing structured exploration, real-time feedback, and taste graduation.

#### Step 1: Configuration
1. The user navigates to the **AI Journey** tab.
2. They select their **Intent / Activity**:
   - *Focus* 🧘 (Filters for low energy, low tempo, acoustic/ambient).
   - *Workout* ⚡ (Filters for high energy, high tempo, techno/rock).
   - *Relax* 🌊 (Filters for low energy, melancholy shoegaze/acoustic).
   - *Adventure* 🚀 (Picks diverse genres across the whole database).
   - *Surprise Me* 🎲 (Randomized selection).
3. They adjust the **Exploration Strength** slider (Safe ➜ Balanced ➜ Wild).
4. They toggle **Fresh Journey** (to avoid hearing tracks recently played in history).
5. They tap **Generate Journey Map**.

#### Step 2: The Subway Map Path
1. The screen shifts to the **Subway Path Map**—a vertical line connecting 6 distinct track nodes:
   - Node 1: `Familiar` (Rose color)
   - Node 2: `Bridge` (Purple color)
   - Node 3: `Bridge` (Purple color)
   - Node 4: `Discovery` (Achromatic white)
   - Node 5: `Discovery` (Achromatic white)
   - Node 6: `Hidden Gem 💎` (Glow gold gradient)
2. A neon line connects the nodes. The first node automatically unlocks and displays a play indicator.
3. The user taps **Node 1** to start playback.

#### Step 3: Now Playing & Vector Debugging
1. The user maximizes the bottom player to view the vinyl disc spinner.
2. They see a description box below the title showing the badge (e.g., `Bridge` - *"A transitional song connecting your known taste to new areas."*).
3. They tap the **Bar Chart Icon (AI Debugger)**.
4. The **RL Recommender Console** slides up showing:
   - **Gauges**: Progress bars showing the attributes of your Permanent Taste vector (e.g. Acousticness: 0.40) vs. your Session Taste vector.
   - **Rankings**: The top 5 tracks in the database closest to your session taste vector.
   - **Console Terminal**: A live stream of RL signals.

#### Step 4: Reinforcement & Graduation
1. **Positive Reinforcement**: The user plays Node 1 past 80% of its duration. The terminal logs a positive signal, and the Session Taste bars nudge closer to the track's profile.
2. **Negative Reinforcement**: The user clicks **Skip Forward** in the first 15 seconds. The terminal logs: *`Skipped early (-0.20 reward).`* The Session Taste bars slide down, and the upcoming queue is dynamically re-sorted.
3. **Merging**: At the end of the journey, the user likes several tracks. They click **Merge Taste Profile**. Confetti shoots across the screen, and the Permanent Taste vector permanently merges with the session achievements.

#### Step 5: Discovery History log
1. The user closes the journey and navigates to **Library**.
2. They tap the **Discovery History** pill at the top.
3. The page displays a chronological log of all tracks explored during their journey sessions:
   - Shows track metadata and cover.
   - Logs the final outcome badge: `Liked` (Green), `Skipped` (Rose), or `Heard` (Gray).
   - Shows the time of discovery.
   - Clicking any item starts playback immediately.
