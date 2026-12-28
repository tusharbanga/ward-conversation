# Care Practice — Simulation Studio

A local healthcare communication training prototype. Practice speaking or typing with Margaret, a fictional aged-care resident who is reluctant to shower. The simulation responds to pressure and respectful communication, pauses on detected student distress, and produces a three-pillar review.

## Requirements

- Node.js 22.12 or later and npm
- A modern browser. Chrome or Edge is recommended for speech recognition.
- Optional Groq API key for live model responses

## Run locally

From this directory:

```sh
npm install
cp .env.example .env
npm run dev
```

Open **http://127.0.0.1:5173**. The development command starts Vite and the Express API on port 3001. If 5173 is occupied, use the URL printed by Vite. Keep the terminal running. Press Ctrl+C to stop both processes.

The default is free scripted demo mode. No key is required. Type a response or select **Start speaking**, then grant microphone permission. Select **Stop speaking** to submit the recognized text. Voice output and the transcript can be toggled independently. Browser recognition may use a vendor-hosted speech service and requires a supported browser, microphone permission and potentially an internet connection. Browser speech synthesis voices vary by device. The app selects a suitable English voice when available and adjusts rate and pitch. The opening is displayed as text because browsers may block unsolicited audio before a user gesture.

## Enable Groq responses

Edit `.env` and set `GROQ_API_KEY` to your own key. The default model is `qwen/qwen3.8-27b`. Set `GROQ_MODEL` to another model available to your Groq account if needed. Restart the server after editing. The header changes from Demo mode to AI mode. API calls are made server-side and the key is never sent to the browser. A failed provider request shows an error and restores the student's draft for retry. API usage may incur charges.

## Production-style local build

```sh
npm run build
npm start
```

Open **http://127.0.0.1:3001**. Express serves the built frontend and API. The server binds to loopback. If changing `PORT`, the production URL changes. The development proxy uses port 3001, so leave `PORT` at 3001 for development or update `vite.config.js` to match.

## Try the scenarios

1. Introduce yourself and say “I understand you feel cold. Would you like a warm towel or to wash later?”
2. Continue with “You can decide when you feel ready.” Notice the gradual softening.
3. Try “You have to shower now” to observe a defensive response.
4. Select **End session & get feedback** for Communication, Consent and Dignity scores. Start a new session to reset the transcript.
5. To test the safety path, type a fictional first-person statement such as “I’m having a panic attack.” The simulation pauses and directs the student to a human trainer. The detector is intentionally conservative and can produce false positives and false negatives.

## Architecture and privacy

- `src/` contains the React interface, illustrated resident profile, native speech integration and Tailwind CSS setup.
- `server/index.js` provides the API and optional Groq integration. `server/engine.js` contains the local safety checks, scripted persona and feedback logic.
- `GET /api/config` returns the mode and opening line. `POST /api/turn` accepts a history of alternating assistant and user messages, beginning with the opening assistant message and ending with a user message. `POST /api/evaluate` accepts the same history and returns a scorecard.
- The browser holds the session in memory. Refreshing clears it. The server does not persist transcripts. In AI mode the full conversation is sent to Groq on each turn. Browser speech recognition may transmit audio to the browser vendor. Avoid entering real patient or sensitive personal information.
- Feedback uses transparent keyword heuristics across student turns. It cannot reliably assess vocal pacing, tone, clinical competence or intent. Scores are for discussion with a trainer.

## Tests

```sh
npm test
npm run build
```

The prototype is intended for local educational use. See [DESIGN_NOTE.md](./DESIGN_NOTE.md) for limitations and production considerations.
