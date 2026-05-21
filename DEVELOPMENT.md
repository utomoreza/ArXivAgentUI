# ArXivAgent UI — Development Guide

## Environment Variables

Copy `.env.example` to `.env.local` and set:

```
VITE_API_BASE_URL=http://arxivagent-dev:8000
```

- `VITE_API_BASE_URL`: Base URL for the ArXivAgent backend API. Default: `http://arxivagent-dev:8000` (Docker container name). Use `http://localhost:8000` when running outside Docker.

## Setup

```bash
npm install
```

## Development Server

```bash
npm run dev
```

Opens at http://localhost:5173

## Running Tests

```bash
npm test
```

Or for a single run (CI mode):

```bash
npm test -- --run
```

## Build

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```
