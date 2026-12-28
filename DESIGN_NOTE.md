# Design note

## Design choices

The interface pairs a calm, illustrated resident profile with a voice-first conversation panel. A typed fallback makes the session usable without a microphone. Native browser speech avoids paid voice APIs, with a selectable output toggle and visible transcript. The server keeps the persona prompt and API key private. Full session history is passed with each turn so Margaret can recall introductions and offers. A deterministic demo mode supports offline practice. Safety checks run before any model request and pause the roleplay with a direct recommendation to contact a human trainer. The scorecard uses the full student transcript to provide concise, explainable practice cues.

## Limitations

The scripted persona uses keywords and is less flexible than the model. The safety detector uses patterns and cannot reliably distinguish every roleplay statement from genuine distress. It is not a clinical risk assessment or emergency service. Feedback is heuristic and cannot measure vocal pacing, nonverbal behavior or intent. Distress disclosures pause the simulation and are excluded from communication scores. Voice availability, quality, privacy and recognition vary across browsers. Sessions live in browser memory and are limited to 100 student turns. No authentication, durable storage or institutional reporting is included.

## Estimated cost per session

Demo mode has no API charges. Browser speech has no app-level per-minute fee, although browser vendors may process audio remotely. For an illustrative 10-turn Groq session, assume 12,000 total input tokens including repeated history and 800 output tokens. At $0.80 per million input tokens and $4.00 per million output tokens for `qwen/qwen3.8-27b`, estimated model cost is $0.0096 + $0.0032 = **$0.0128** per session. Evaluation is local and adds no model tokens. Actual costs vary with history length, model and pricing. Check [Groq model pricing](https://console.groq.com/docs/models) before deployment. Hosting and network costs are excluded.

## Next steps

Validate scenarios and rubrics with aged-care educators and people with lived experience. Add a professionally reviewed distress protocol, multilingual detection, escalation contacts and a trainer-led recovery flow. Evaluate false positives and negatives with representative test cases. Add authentication, rate limits, server-side session integrity, consent and retention controls before institutional deployment. Consider approved speech services, accessibility testing, secure hosting and aggregate instructor reporting.
