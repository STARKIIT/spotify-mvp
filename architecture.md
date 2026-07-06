# Technical Architecture: Spotify AI-Discovery MVP

This document outlines the technical architecture of the **Spotify AI-Discovery MVP** web application, describing how the client-side vector recommendation engine, reinforcement learning loop, generative AI interface, and player subsystems coordinate to deliver the AI Journey and AI DJ experiences.

---

## 1. System Architecture Overview

The application is built as a **Single-Page Application (SPA)** using React, TypeScript, and TailwindCSS. It utilizes a **Client-Side-Only Architecture** to provide high-speed recommendation updates, instant state logging, and offline compatibility (via fallback mock generators) without requiring external servers or databases.

![Spotify AI Architecture Diagram](/Users/likhityadav/.gemini/antigravity-ide/brain/38ba2a60-b341-480b-859c-936fd7cc21ce/spotify_ai_architecture_1783330736925.png)

```mermaid
graph TD
    %% User Interactions
    User((User)) -->|Interacts| UI[App Shell & Mobile Frame]
    
    %% UI Components
    subgraph UI Layer [UI & Presentation]
        UI --> Nav[Bottom Nav]
        UI --> Player[Bottom Music Player]
        UI --> Dbg[AI Debugger Console]
        UI --> Pages[Tab Pages: Home, Search, Library, AI Journey, AI DJ]
    end

    %% State Management & Logic
    subgraph Business Logic [Core Context & Hooks]
        Pages -->|Triggers| PlaybackCtx[Playback Context]
        Player -->|Controls & Hooks| PlaybackCtx
        Dbg -->|Reads Logs & Vectors| PlaybackCtx
    end

    %% Recommender & Data
    subgraph Recommender System [Recommender Engine]
        PlaybackCtx -->|Calculates Cosine Similarity| VecMath[Vector Math Engine]
        PlaybackCtx -->|Filters & Sorts| DB[(Track Library: library.ts)]
        PlaybackCtx -->|Applies RL Rewards| TasteProfile[Taste Vectors: Permanent & Temporary]
    end

    %% AI Integrations
    subgraph AI Service [Generative AI Layer]
        PlaybackCtx -->|Requests DJ Script / Journey Plan / Playlist| Gemini[Gemini API Client]
        Gemini -->|Returns Scripts| Speech[Web Speech Synthesis API]
    end

    %% Audio Playback
    subgraph Media Layer [Audio Player]
        PlaybackCtx -->|Controls Play/Pause/Skip| HTML5[HTML5 Audio API]
        HTML5 -->|Plays Streams| CDN[Royalty-Free CDNs]
        HTML5 -->|Completion/Skip Events| PlaybackCtx
    end
```

---

## 2. Recommendation & Vector Math Engine

Every track in the library is associated with a **5D Vector Embedding** representing its acoustic features:
$$\mathbf{v} = [f_{\text{acousticness}}, f_{\text{energy}}, f_{\text{valence}}, f_{\text{tempo}}, f_{\text{electronica}}]$$

### Cosine Similarity Calculation
To recommend tracks that match the user's active taste vector ($\mathbf{t}$), the engine calculates the **Cosine Similarity** ($\cos \theta$) between the taste vector and each track embedding ($\mathbf{v}_i$) in the database:

$$\text{Similarity}(\mathbf{t}, \mathbf{v}_i) = \frac{\mathbf{t} \cdot \mathbf{v}_i}{\|\mathbf{t}\| \|\mathbf{v}_i\|} = \frac{\sum_{j=1}^{5} t_j v_{ij}}{\sqrt{\sum_{j=1}^{5} t_j^2} \sqrt{\sum_{j=1}^{5} v_{ij}^2}}$$

Tracks are categorized into discovery bands based on their similarity score:
* **Familiar**: $\text{Similarity} \ge 0.75$
* **Bridge**: $0.45 \le \text{Similarity} < 0.75$
* **Discovery**: $0.15 \le \text{Similarity} < 0.45$
* **Hidden Gem**: $\text{Similarity} < 0.45$ and $\text{Popularity} \le 0.45$

---

## 3. Reinforcement Learning (RL) Loop

The core innovation of the app is the separation of **Permanent Taste** and **Temporary Session Taste**, coupled with a real-time feedback loop.

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Player as Music Player
    participant Ctx as Playback Context
    participant Vec as Vector Math Engine
    participant Dbg as AI Debugger Console

    User->>Player: Performs action (Skip, Replay, Complete)
    Player->>Ctx: Reports playback event
    
    rect rgb(30, 30, 30)
        Note over Ctx: Evaluate RL Signal
        alt Skip < 15s
            Ctx->>Vec: updateVector(temporaryTaste, song.embedding, -0.2)
        else Complete listen (>80%)
            Ctx->>Vec: updateVector(temporaryTaste, song.embedding, +0.1)
        else Replay track
            Ctx->>Vec: updateVector(temporaryTaste, song.embedding, +0.25)
        else Like song
            Ctx->>Vec: updateVector(temporaryTaste, song.embedding, +0.35)
        end
        Vec-->>Ctx: Returns updated temporaryTaste vector
    end

    Ctx->>Dbg: Logs reward signal & updates gauges
    Ctx->>Player: Re-sorts queue matching new session vector
    
    opt Merge Taste Profile
        User->>Ctx: Clicks "Merge Taste"
        Ctx->>Ctx: permanentTaste = temporaryTaste
        Ctx->>Dbg: Logs taste graduation
    end
```

### Vector Update Math
When a reward signal weight ($w$) is applied, the taste vector is updated element-wise and clamped between $0.0$ and $1.0$:

$$\mathbf{t}_{\text{new}} = \text{clamp}\left(\mathbf{t}_{\text{old}} + w \cdot \mathbf{v}_{\text{track}},\, 0.0,\, 1.0\right)$$

---

## 4. AI Journey path Planner

When starting an AI Journey, the planner structures a 6-step path that connects the user's familiar zone to a completely uncharted musical gem:

```
[Step 1: Familiar] (Sim >= 0.75) 
       ↓
[Step 2: Transition] (Sim 0.60 - 0.75)
       ↓
[Step 3: Pure Bridge] (Sim 0.45 - 0.60)
       ↓
[Step 4: Discovery] (Sim 0.25 - 0.45)
       ↓
[Step 5: Deep Discovery] (Sim 0.15 - 0.35)
       ↓
[Step 6: Hidden Gem 💎] (Sim < 0.45, Popularity <= 0.45)
```

1. **Similarity Filtering**: The engine ranks the 28 library tracks relative to the user's `permanentTaste` vector and splits them into the bands shown above.
2. **Path Generation**: It selects the closest matching track from each band, ensuring **zero repeats** if the *Fresh Journey* toggle is checked.
3. **Generative Overview**: The path metadata is sent to the Gemini client to draft a personalized text blueprint summarizing the transition.

---

## 5. Generative AI & Speech Integration

Generative features rely on direct client-to-server HTTP fetch calls to **Google AI Studio's Gemini API**, avoiding the need for an intermediate API gateway.

### Call Flow
1. **Authentication**: Reads the API key from local storage (input via settings modal) and appends it as a query parameter `?key=GEMINI_API_KEY`.
2. **DJ Intro Generation**: Constructs a prompt listing the user's recent spins, the target track name, artist, and genre.
3. **Web Speech API**: Passes the returned script text to the browser's `SpeechSynthesisUtterance`.
   - Listens to the `onstart` event to animate the pulsing green DJ orb.
   - Listens to the `onend` event to automatically trigger the HTML5 music player and transition back to the main app dashboard.
4. **Mock Fallback**: If the API key is missing or the network is offline, a local module automatically selects pre-personalized templates to keep the app fully functional for testing.
