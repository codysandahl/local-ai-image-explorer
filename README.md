# Local AI Image Explorer

A lightweight app for fast, iterative visual exploration with AI-generated images.

## What it does

- Continuously generates image prompts and images from a base prompt
- Uses remix phrases to create variation across generations
- Lets you pause and resume the generation loop at any time
- Lets you click a generated image to promote its prompt into the new base prompt
- Shows images in a lightbox with full metadata
- Downloads images with attached metadata

## Prerequisites

- Node.js 18+
- Python 3.11+
- An OpenAI-compatible API provider (OpenAI, local models, etc.)

## Intent-Driven Development

This project is primarily an experiment with intent-driven software development (IDSD) practices. IDSD differs from spec-driven development (SDD) in focus and level of detail. Where SDD attempts to control the AI with technical detail, IDSD attempts to guide the AI with the most important objectives and lets the AI fill in the gaps.

This project started as an intent file (`docs/intent/INTENT.md`) and an Excalidraw wireframe (`docs/wireframes/main.svg`). I then exctracted a `DESIGN.md` file from my personal website (codysandahl.com) and created a mockup of the interface (`docs/wireframes/main.html`). With these artifacts in hand, I unleashed Claude Code to implement the project.

This version was created by Claude Sonnet 5, but I also implemented the entire project with my local AI via Qwen 3.6 35B-A3B. The local version worked perfectly well, but this version is nicer so I'm going to share this one!

## Setup

### 1. Backend

This project uses a dedicated virtual environment at `src/backend/.venv` — always install and run backend Python through it, not the system Python.

```bash
# Make the venv (first time setup only)
cd src/backend
python3 -m venv .venv
source ./.venv/bin/activate
pip install -r requirements.txt

# Create .env file
cp ../../.env.example ../../.env
# Edit .env with your provider base URL and API key
```

### 2. Frontend

```bash
cd src/frontend
npm install
```

### 3. Run

Terminal 1 — Backend:
```bash
cd src/backend
source ./.venv/bin/activate
uvicorn main:app --reload --host 0.0.0.0 --port 8011
```

Terminal 2 — Frontend (either shell):
```bash
cd src/frontend
npm run dev
```

Open http://localhost:5173 in your browser.

## Configuration

Set the following environment variables (see `.env.example`):

| Variable | Description | Default |
|----------|-------------|---------|
| `PROVIDER_BASE_URL` | OpenAI-compatible API endpoint | `https://api.openai.com` |
| `PROVIDER_API_KEY` | API key for the provider | (required) |

### Creativity level instructions

See [How Remixing Works](#how-remixing-works) below for the full explanation. Short version: the instruction text for Mild/Normal/Wild lives in `src/backend/app/creativity_levels.json`, edits require a backend restart, and a missing/broken file prevents the backend from starting.

## How Remixing Works

Each new image starts from two inputs you control: the **base prompt** and your **remix phrases** list. On every generation the backend:

1. Randomly samples 1-3 of your remix phrases (or none, if the list is empty) — this is why successive images vary even with a static remix list.
2. Sends the base prompt plus that sample to the **text model**, with a system instruction chosen by your selected **creativity level** (Mild/Normal/Wild).
3. The text model rewrites the base prompt into one new, fully-formed image prompt, weaving the sampled remix phrases in as new descriptive detail (composition, lighting, texture, atmosphere, medium) rather than copying them verbatim.
4. That rewritten prompt goes to the **image model** to render the picture.

The remix phrases are always just raw *directions* handed to the text model (e.g. "Creative directions to weave in: dramatic clouds, golden hour") — they never touch the image model directly and are never used verbatim. What actually changes between Mild/Normal/Wild is how much license the text model has to run with those directions versus sticking to the base scene. This is a prompt-instruction change, not a temperature change — `temperature` is fixed regardless of level.

- **Mild** — stay close to the base scene; only subtle, tasteful adjustments (lighting/color/texture). Core subject and composition stay unchanged, and the remix phrases nudge rather than reshape the result.
- **Normal** — meaningfully reinterpret the scene, incorporating the remix phrases as new descriptive detail while keeping the subject recognizable.
- **Wild** — take significant creative liberties with composition, style, medium, setting, or mood; remix phrases are treated as loose inspiration rather than literal constraints, so the same phrase can push the result in very different directions each time.

Because the remix sample is randomized *and* the creativity level controls how far the rewrite can stray, the two compound: "Wild" with a long remix list produces the most varied results; "Mild" with no remix phrases produces near-repeats of the base prompt.

### Editing the creativity level instructions

The instruction text for each level lives in `src/backend/app/creativity_levels.json` — a plain JSON file, not Python code:

```json
{
  "levels": {
    "mild":   { "label": "Mild",   "instruction": "..." },
    "normal": { "label": "Normal", "instruction": "..." },
    "wild":   { "label": "Wild",   "instruction": "..." }
  }
}
```

To change how a level behaves, edit its `instruction` string (the `label` field is just documentation and isn't read by the app — the dropdown labels are fixed in the frontend) and restart the backend: the file is read once at startup and cached, so edits don't hot-reload. All three level ids (`mild`, `normal`, `wild`) must be present with non-empty `label`/`instruction` strings — if the file is missing, contains invalid JSON, or is missing one of the required levels, the backend fails to start and prints an error naming the problem, rather than silently falling back.

## Usage

1. **Select models**: Choose text and image models from the dropdowns (loaded from your provider)
2. **Enter a base prompt**: Describe the visual space you want to explore
3. **Add remix phrases** (optional): One per line — these guide variation in generations
4. **Pick a creativity level**: Mild, Normal, or Wild — controls how far the text model deviates from your base prompt
5. **Configure settings**: Set image size, seed if desired
6. **Press Play**: Images will start appearing in the grid
7. **Click an image**: Opens a lightbox with metadata; click "Use as Base Prompt" to redirect exploration
8. **Download**: Save images with their generation metadata

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Zustand
- **Backend**: Python FastAPI
- **Communication**: REST API (JSON + base64 image data)

## Constraints

- Default image size: 512×512
- Target interval between images: ≤10 seconds
- Images stored in memory only (no disk writes unless downloaded)
- Lightbox pauses generation automatically
- DESIGN.md created based on codysandahl.com website
