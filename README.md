# Critter Times — Math Mastery Adventure (Addition & Multiplication 1–12)

A playful, storybook-inspired web app designed to help kids (especially ages 6–9) master **Addition (+1 to +12)** and **Multiplication (1× to 12×)** tables. It starts small with interactive visual helpers, automatically fades crutches into pure memory recall as fluency grows, introduces math shortcuts and self-checking strategies, and rewards progress with Star Coins, customizable explorer avatars, adoptable leveling virtual pets, an interactive Petting Zoo, and 10-question Time Trials with saved family leaderboards.

**Live App:** [https://critter-math.cloud.run](https://critter-math.cloud.run)

---

## Key Features

### 1. Progressive Scaffolding & Fading Crutches (4 Mastery Levels)
Every table category (`1×`–`12×` and `+1`–`+12`) adapts independently across 4 levels:
- **Level 1 · Explorer (Full Visual Helpers):** Starts small (partner numbers `1–6`, expanding to `1–9` and `1–12`). Displays interactive dot-group trays & skip-counting stones (for Multiplication) or Make-a-10 Ten-Frames & Count-On stepping stones (for Addition), paired with 4 chunky choice buttons.
- **Level 2 · Adventurer (Peek Hints):** Visual helpers start hidden to encourage recall from memory, with an optional **Peek at Visual Hint** button (clean recall earns bonus Star Coins).
- **Level 3 · Champion (Number Pad Recall):** Visual crutches are removed and input switches to a large touch-friendly **Number Pad** (with full physical keyboard support). Mistakes still trigger gentle visual teaching explanations rather than harsh penalties.
- **Level 4 · Star Master (Gold Crown):** Pure recall fluency earns the table's Gold Crown on the Adventure Map.

### 2. Adventure Map, Completion Stars & 5-Round Star Cap
- Tables are grouped into 4 progressive stages: **Sprout Meadow** (`1, 2, 5, 10`), **Sunny Brook** (`3, 4, 11`), **Cloud Peak** (`6, 7, 8, 9`), and **Starlight Summit** (`12`).
- **Small Star (1+ completions):** Earned on every category after finishing 1 round.
- **Giant Star (5+ completions):** Completing a category 5 times upgrades it to a gleaming Giant Star (and awards Stage Stars once all tables in a stage are completed).
- **5-Round Star Coin Cap:** After 5 completions of a table level, that level remains playable for review but no longer awards additional Star Coins—nudging learners forward to new tables, Grand Mix, or Time Trials!

### 3. Secret Shortcuts & Math Detective Self-Checks
- **Welcome Intro Guide:** Greets new explorers with a 3-step illustrated adventure overview (reopenable anytime from the `?` button).
- **Post-Round Secret Shortcuts:** Completing a round unlocks that table's shortcut with a worked example (e.g., *Mirror Rule*, *Double-Double*, *Half-of-Ten*, *Break 7 into 5+2*, *Ten Take-Away for 9×*, *Make-a-10 Bridge*, and *+9 Add-10-Step-Back-1*).
- **Math Detective: Check Your Own Work:** Teaches 8 Multiplication self-checks (such as *Even Number Rule*, *Odd × Odd = Odd*, *5s/10s Endings*, *Magic 9s Digit Sum*, and *3s Digit Sum*) and 8 Addition self-checks (*Even + Even = Even*, *Odd + Odd = Even*, *Even + Odd = Odd*, *Make-a-10 Partners*, *Subtract-Back*), triggering **live Detective Clues** when a wrong guess violates a rule.

### 4. Star Coins, Customizable Explorer Avatar & Leveling Virtual Pets
- **Customizable SVG Explorer Avatar:** Layered gradient artwork with 6 skin tones, 6 hairstyles, 6 hair colors, and 19 unlockable hats, outfits, accessories, and scenic backgrounds (with live try-on previews in the Shop).
- **8 Illustrated Virtual Pets (`Lv.1` → `Lv.10`):** Custom picture-book illustrations (*Pip the Baby Fox, Mochi the Cloud Bunny, Bloop the Lily Frog, Pebble the Pocket Dino, Luna the Starry Owl, Spark the Mini Dragon, Bubbles the Sea Narwhal,* and *Nova the Star Unicorn*).
- **Critter Level-Ups:** Every critter progresses from **Lv.1 (Tiny Pal)** to **Lv.10 (Grand Star Master)** with evolving titles, XP bars, and shimmering tier badges/auras. Equipped buddies earn XP after finished math rounds, and any critter can be fed treats (`5 ⭐`) or trained directly (`10 ⭐`) to level up.
- **Interactive Petting Zoo:** All unlocked critters that aren't currently equipped roam in a cozy sunlit **Petting Zoo** meadow where kids can tap critters for belly rubs and floating hearts, pet the entire zoo at once, feed treats, rename, level up, or swap them into the Equipped Buddy slot.

### 5. 10-Question Time Trials & Saved Leaderboards
- Beating the final stage (**Starlight Summit: `12×` or `+12`**) unlocks **10-Question Time Trials** for that subject.
- Kids race a live stopwatch across 10 randomized `1–12` questions using the Number Pad or keyboard.
- Scores are saved to Firestore and displayed on a **Family & Personal Leaderboard** ranked by score out of 10, then fastest time.

### 6. Multiple Kid Profiles Under One Google Login
- Parents sign in once with Google and can create and switch between up to **6 kid profiles** via the **Who's Playing?** modal—each with completely separate Star Coins, avatar wardrobe, virtual pets, mastery maps, and leaderboard entries.
- Progress saves immediately on every answered question, and unsigned preview play persists across sections and merges cleanly on sign-in.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Lucide Icons, Vanilla CSS (`Fredoka` & `Nunito` typography)
- **Backend / Hosting:** Node.js 22 + Express 5 serving the static production bundle on **Google Cloud Run**
- **Authentication & Database:** Firebase Authentication (Google Sign-In via `signInWithPopup`) + **Cloud Firestore Enterprise** (named database `critter-times-db`) with strict least-privilege Security Rules (`firestore.rules`, independently audited 5/5)

---

## Firestore Data Model (`firebase-blueprint.json`)

| Collection | Document ID Pattern | Purpose |
| :--- | :--- | :--- |
| `kidProfiles` | `{uid}_{slug}` | Per-child profile (Star Coins, avatar look, owned items, active buddy pet) |
| `skillProgress` | `{profileId}_{mode}_t{1..12}` | Per-table mastery level (`1–4`), `roundsCompleted` (`1+` Small Star, `5+` Giant Star), and per-fact scores (`0–5`) for `'mul'` and `'add'` |
| `profilePets` | `{profileId}_{speciesId}` | Adopted virtual pets, nicknames, happiness (`0–100`), care XP (`treatsGiven`), and level (`1–10`) |
| `practiceLogs` | Auto ID | Append-only completed practice round history |
| `timeTrialScores` | Auto ID | Append-only 10-question Time Trial leaderboard entries |

All collections enforce `request.auth != null`, `ownerId == request.auth.uid`, parent-profile ownership verification (`ownsProfile()`), immutable identity/timestamp fields, strict schema allowlists (`hasAll` + `hasOnly`), type/size bounds, and server-clock validation (`== request.time`).

---

## Local Development

### Prerequisites
- Node.js 22+ (or Bun 1.2+)
- A configured `firebase-applet-config.json` pointing to your Firebase Web App and named Firestore Enterprise database

### Commands
```bash
# Install dependencies
bun install   # or: npm install

# Start Vite dev server
bun run dev   # or: npm run dev

# Type-check and build production bundle into dist/
bun run build # or: npm run build

# Lint Firestore security rules
bun run lint:rules

# Run production Express server (listens on $PORT or 8080)
npm start
```

---

## Project Structure

```text
├── index.html                        # App entry HTML & Google Fonts
├── server.js                         # Production Express server (Cloud Run ready)
├── firebase-blueprint.json           # Canonical Firestore schema blueprint
├── firestore.rules                   # Least-privilege Firestore Security Rules
├── public/art/pets/*.webp            # 8 storybook-illustrated virtual pet portraits
└── src/
    ├── App.tsx                       # Auth, multi-profile Firestore sync, instant persistence
    ├── firebase.ts                   # Firebase SDK init & structured FirestoreErrorInfo
    ├── types.ts                      # Shared TypeScript interfaces
    ├── index.css                     # Sleek glassmorphic CSS design system & mobile bottom dock
    ├── data/catalog.ts               # Stages, shortcuts, Detective checks, items, pets, level tiers
    ├── utils/
    │   ├── practiceEngine.ts         # Adaptive question & Time Trial generators, mastery logic
    │   └── sound.ts                  # Warm marimba/kalimba Web Audio synthesizer & streak chimes
    └── components/
        ├── AvatarSvg.tsx             # Layered gradient customizable SVG explorer avatar
        ├── PetSvg.tsx                # Illustrated pet portrait with Lv.1-10 badges & tier auras
        ├── VisualHint.tsx            # Dot-group trays, skip-counting, Ten-Frames & Count-On hops
        ├── WelcomeIntro.tsx          # Illustrated onboarding guide
        ├── PracticeArena.tsx         # Core 4-level adaptive practice view with star cap
        ├── MasteryMap.tsx            # 1-12 Adventure Map, stars, Detective Toolkit & history
        ├── TimeTrialsView.tsx        # 10-question stopwatch trials & Family/Personal Leaderboard
        ├── ShopView.tsx              # Star Coin shop for pets & live-previewed avatar items
        ├── SanctuaryView.tsx         # Avatar closet, Equipped Buddy & interactive Petting Zoo
        └── ProfileSwitcherModal.tsx  # Multi-kid profile switcher & creator
```
