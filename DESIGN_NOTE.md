# Design note

I built Care Practice as a short roleplay for practising how to talk with Margaret about having a shower. I wanted the student to be able to try a different approach and see how Margaret might respond, without making the exercise feel like a clinical assessment.

## Design choices

The student can speak or type. Margaret's replies can be read on screen and played aloud, and the conversation stays visible so the student can follow what was said. I pass the earlier turns to the language model so Margaret can remember details such as an introduction or an offer of a warm towel. Her replies are also guided by the student's wording: a demand makes her more guarded, while a patient offer of choices gives her room to decide. There is a demo mode for trying the flow without an API call.

If a student says something that looks like genuine distress, the roleplay pauses and points them to a trainer. The closing review gives brief practice cues about communication, consent and dignity. It is meant to help someone reflect, not to give them a pass or fail.

## Limitations

This is a prototype. The distress check looks for patterns in text, so it can miss a real disclosure or pause the roleplay when someone is only acting. It cannot judge tone, body language or what a student intended. Margaret's memory and reactions can also be inconsistent. Browser speech recognition and voice playback differ between devices, and the browser may send audio to its own speech service. The app does not keep a permanent transcript, and it has no sign-in or trainer reporting. It should not be used to make care decisions.

## Estimated cost per session

Demo mode does not call the model. For a rough 10-turn session using Groq's `qwen/qwen3.8-27b`, I estimated 12,000 input tokens and 800 output tokens in total, including the conversation history sent on later turns. At $0.80 per million input tokens and $4 per million output tokens, that comes to about **$0.0128 per session**. The review is calculated locally. Actual use will vary with conversation length and model pricing; hosting and network costs are not included. I would check [Groq's current model pricing](https://console.groq.com/docs/models) before using this estimate for a real budget.

## Next steps

I would first ask aged-care educators and people with lived experience to review Margaret's scenario and the feedback. Then I would test the distress check, including cases it misses and cases it flags by mistake, and improve the trainer handoff. Before using this with a class, I would also review accessibility, privacy and consent, and add suitable sign-in and usage limits.
