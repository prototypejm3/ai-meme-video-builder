# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains an AI Meme Video Builder app with a React frontend and Express API backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Tailwind CSS v4, Zustand, Framer Motion, Lucide React

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── meme-video-builder/ # React + Vite frontend (served at /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## AI Meme Video Builder Features

- **Segment Editor**: Build video from multiple segments with character name, model, voiceover text, caption, innie line, upload image/video, duration slider, voice dropdown
- **Voice Profiles**: Create/save named voice presets (pitch, rate, volume) using Web Speech API. Profiles persisted to DB.
- **Intro/Outro**: Text areas for optional intro/outro voiceover
- **Video Preview**: 9:16 canvas with TikTok-style bold captions, character overlay, real-time canvas rendering
- **Video Generation**: Browser Canvas API + MediaRecorder to export WebM video
- **Templates**: Save/load project templates
- **Project Save/Load**: Persist projects to PostgreSQL via REST API
- **Dark Mode**: Forced dark theme with neon pink accent

## Database Schema

- `projects` — saved video projects (name, intro, outro, segments JSON, voiceProfileId)
- `templates` — saved templates (name, segments JSON, voiceChoice, intro, outro)
- `voice_profiles` — voice presets (name, audioData, voiceSettings JSON)

## API Routes

All under `/api`:
- `GET/POST /projects`
- `GET/PUT/DELETE /projects/:id`
- `GET/POST /templates`
- `GET/DELETE /templates/:id`
- `GET/POST /voice-profiles`
- `DELETE /voice-profiles/:id`
