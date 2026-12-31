---
title: SpeechInput
---

# SpeechInput

A microphone button: press to start, press to stop, with a level meter that is decoration and a status line
that is not.

<Canvas name="Playground" family="speech-input" />
<!-- controls: Playground -->

## The microphone is a prop, not internal state

`isRecording` is the app's. An agent that speaks into a thread has to know when the microphone is open; a
component that keeps that to itself hides the most important fact on the screen from the code that needs it.

The same goes for `level`: pass the analyser's 0–1 value and the meter follows. Without it the bars sit at
their floor, which reads as "open, nothing coming in" rather than as a broken widget.

## Accessibility

The button is `aria-pressed`, named *Dictate* while idle and *Stop recording* while open. The meter is
`aria-hidden` and the bars are CSS — a screen reader hears the `status` words (`Recording 0:04`), never a
level.
