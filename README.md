# 🌌 GALAXIV — Colonize the Milky Way

A real-time multiplayer galaxy colonization game built with SvelteKit, Turso (libsql), and Drizzle ORM. Players colonize real star systems from the Milky Way, manage resources and population, research technologies, and compete or cooperate with other commanders.

## Features

- 🗺️ **Interactive Starmap** — Navigate a canvas-rendered 2D projection of 24 real nearby stars with accurate spectral types, distances, and properties
- 🌍 **Planet Colonization** — Each star has 2–6 procedurally generated planets with unique types (rocky, oceanic, volcanic, ice, gas, desert, barren)
- ⚙️ **Resource Management** — Balance population growth, resource consumption, research output, and industrial production
- 🔬 **Tech Tree** — Three branches: Propulsion (expand range), Ecology (grow faster), Industry (produce more efficiently)
- ⚔️ **Invasion System** — Send fleets to enemy colonies to invade and capture them
- 📡 **Educational Facts** — Each real star has detailed scientific information about its properties
- 🔄 **Real-time Updates** — Game state polls every 10 seconds; population/resources compute lazily on access
- 👥 **Multiplayer** — Each player is their own faction with a unique color

## Setup

### Prerequisites

- Node.js 18+
- A [Turso](https://turso.tech) account (free tier works)
- (Optional) Cloudflare account for deployment

### 1. Clone and Install

```bash
git clone <repo>
cd galaxiv
npm install
```

### 2. Create Turso Database

```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Create a database
turso db create galaxiv

# Get your URL and token
turso db show galaxiv --url
turso db tokens create galaxiv
```

### 3. Initialize the Schema

```bash
# Run the migration SQL against your Turso database
turso db shell galaxiv < drizzle/0000_initial.sql
```

### 4. Configure Environment

```bash
cp .env.example .env
# Fill in your TURSO_DATABASE_URL and TURSO_AUTH_TOKEN
```

### 5. Run Locally

```bash
npm run dev
```

The game will auto-seed the star database on first player registration.

## Deploying to Cloudflare Pages

```bash
# Set secrets
wrangler secret put TURSO_DATABASE_URL
wrangler secret put TURSO_AUTH_TOKEN
wrangler secret put SESSION_SECRET

# Deploy
npm run build
npm run deploy
```

## Game Mechanics

### Colonies
- Each colonized planet maintains a population that grows over time (capped by `livable_space × ecology_multiplier`)
- 1 resource supports 1 population unit per hour; Industry consumption increases this
- If resources run out, the colony starves at 15% population loss per hour
- Colony dies if population drops below 10

### Resource Allocation
Each colony's population is split between:
- **Research** → generates Research Points (RP) used for tech upgrades
- **Industry** → generates Industry Points (IP) used to launch fleets

### Tech Tree
| Category | Effect per level |
|----------|-----------------|
| **Propulsion** | Increases colonization range (1→6→12→20→30… ly) and fleet speed |
| **Ecology** | +20% population capacity and growth rate |
| **Industry** | +25% resource efficiency and industrial output |

### Fleet & Combat
- Sending population between planets costs Industry Points
- Inter-system travel time scales with distance and propulsion level
- Sending fleet to an enemy colony = **invasion**: if attackers > defenders, colony is captured

## Star Data

Stars included: Sol, Proxima Centauri, Alpha Centauri A/B, Barnard's Star, Wolf 359, Sirius A/B, Epsilon Eridani, Tau Ceti, 61 Cygni A/B, Procyon, Epsilon Indi, Altair, Vega, Fomalhaut, Pollux, Arcturus, Aldebaran, Rigel, Betelgeuse, Deneb

Data sourced from the HYG Star Database, NASA/ESA catalogs, and published stellar parameters.

## Stack

- **Frontend**: SvelteKit 5 (Svelte 5 runes), Tailwind CSS v4
- **Database**: Turso (libsql) + Drizzle ORM
- **Hosting**: Cloudflare Pages + Workers
- **Fonts**: Orbitron (display), Exo 2 (body), JetBrains Mono (data)
