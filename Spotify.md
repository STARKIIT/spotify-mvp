I think this is a great direction, and I'd actually structure it as **an AI-first Spotify clone**, not just "Spotify + one new feature."

The project should feel like:

> **"What if Spotify itself was redesigned around AI-assisted music discovery?"**

That means **95% familiar Spotify** (users immediately know how to use it), with **5% novel AI capabilities** that solve your validated hypotheses.

---

I would make the project architecture something like this:

```
spotify-ai-discovery/
│
├── apps/
│   ├── web/                     # Next.js Spotify clone
│   ├── api/                     # Backend
│   └── workers/                 # Background recommendation jobs
│
├── packages/
│   ├── ui/
│   ├── ai/
│   ├── recommender/
│   ├── embeddings/
│   └── shared/
│
├── docs/
│   ├── architecture.md
│   ├── recommender.md
│   ├── discovery-mode.md
│   └── roadmap.md
```

---

# I'd organize the MVP into four systems

## 1. Spotify Core

Exactly what users expect.

### Home

* Recently Played
* Jump Back In
* Made For You
* AI DJ
* AI Playlist
* Your Mixes
* New Releases

### Library

* Liked Songs
* Albums
* Artists
* Playlists

### Search

* Search
* Genres
* Artists
* Podcasts

### Player

Almost pixel-perfect Spotify.

---

## 2. Existing AI (Spotify-inspired)

Replicate current AI experiences.

### AI DJ

Voice introduces music.

```
"Good evening.

You've been listening to indie rock this week.

Let's continue with a few favorites before showing you something different."
```

---

### AI Playlist

Prompt

```
Songs for rainy evening coding
```

↓

LLM

↓

Playlist

---

## 3. Your AI Feature (Main MVP)

This becomes a completely new navigation item.

```
Home

Search

Library

AI Journey ⭐
```

or

```
Home

Search

Library

Discover
```

I prefer

## AI Journey

because it immediately communicates that this is different from Search or Home.

---

# AI Journey Flow

```
Open AI Journey

↓

AI asks

What are you trying to do?

○ Focus

○ Workout

○ Relax

○ Adventure

○ Surprise Me

↓

Exploration Strength

Safe ─────── Wild

↓

Fresh Journey

☑ No repeats

↓

Start
```

---

# AI Planner

The planner builds a path.

```
Known

↓

Bridge

↓

Bridge

↓

Discovery

↓

Discovery

↓

Hidden Gem
```

instead of

```
10 unrelated recommendations
```

---

# Temporary Discovery Space

The key innovation.

During Journey

AI stores

```
Discovery Profile

Dream Pop

0.72

Shoegaze

0.43

Jazz

0.18
```

instead of modifying

```
Permanent Profile
```

---

Only after

❤️ Like

➕

Playlist

🔁 Replay

does AI merge discoveries.

---

# Recommendation Labels

Every recommendation receives a badge.

```
🟥 Familiar

Already fits your taste

---------------------

🟣 Bridge

Helping connect tastes

---------------------

⚪ Discovery

Entirely new music
```

These labels should appear on cards, queue items, and now-playing screens.

---

# Discovery History

New page

```
Discovery History

Yesterday

Discovered

Novo Amor

Liked

✓

----------------

Japanese Jazz

Skipped

----------------

French House

Saved

✓
```

Users can revisit discoveries without affecting their main library.

---

# Reinforcement Learning Layer

Instead of only recording likes, the system captures session behavior.

```
Song

↓

Skip

↓

Negative reward

------------

Replay

↓

Positive reward

------------

Save

↓

Strong reward

------------

Complete listen

↓

Medium reward
```

The planner adjusts recommendations within the same session.

---

# Tech Stack

## Frontend

* Next.js 15
* React
* TypeScript
* TailwindCSS
* shadcn/ui
* Zustand
* Framer Motion
* React Query

---

## Backend

* FastAPI
* PostgreSQL
* pgvector
* Redis
* Celery

---

## AI

### LLM

Claude / GPT-5.5

Used for

* AI DJ scripts
* Journey planning
* Playlist generation
* Explanations

---

### Embeddings

Gemini Embeddings

or

OpenAI text embeddings

Used for

* Artist similarity
* Song similarity
* Genre similarity

---

### Recommendation Engine

Hybrid

```
Collaborative Filtering

+

Embedding Search

+

Session Reinforcement

+

Journey Planner
```

---

# Database

```
Users

Playlists

Artists

Songs

LikedSongs

ListeningHistory

DiscoverySessions

DiscoverySignals

PermanentTaste

DiscoveryTaste

JourneyPlans

AIPlaylists
```

Notice

PermanentTaste

and

DiscoveryTaste

are separate.

That separation is your biggest innovation.

---

# Architecture

```
User

↓

Spotify UI

↓

API

↓

Recommendation Engine

↓

LLM Planner

↓

Journey Plan

↓

Session Reward Model

↓

Temporary Discovery Profile

↓

Recommendations

↓

User Feedback

↓

Reward Update

↓

Merge?

↓

Permanent Taste
```

---

# Milestones

## Phase 1

Spotify Clone

* Authentication
* Home
* Search
* Library
* Player
* Playlists
* Liked Songs

---

## Phase 2

Existing AI

* AI DJ
* AI Playlist

---

## Phase 3 (Your MVP)

AI Journey

* Intent selection
* Exploration slider
* No repeats
* Journey planner
* Discovery labels
* Temporary taste profile
* Reinforcement signals

---

## Phase 4

Analytics

Track KPIs aligned with your hypotheses:

* Discovery session adoption
* Percentage of discovery songs completed
* Likes/save rate for discovery songs
* Promotion rate from temporary → permanent taste
* Artist diversity index
* Skip rate by recommendation label (Familiar vs Bridge vs Discovery)
* 7-day return to AI Journey

---

# For Antigravity

I would **not** give Antigravity a short prompt. This project is large enough that it deserves a proper engineering specification.

I'd produce approximately a **25–35 page `architecture.md`** covering:

* Product Vision
* User Personas
* UX Flows
* Information Architecture
* Screen-by-screen specifications
* Component hierarchy
* Backend architecture
* Database schema
* AI architecture
* Recommendation engine
* Journey planner
* Prompt engineering
* Reinforcement learning loop
* API contracts
* Design system (Spotify-inspired)
* State management
* Folder structure
* Development roadmap
* Deployment architecture

That level of detail is much more likely to produce a high-quality implementation from an AI coding agent than a brief outline. I think it's worth investing in because your AI Journey concept is now substantial enough to justify a full product specification.
