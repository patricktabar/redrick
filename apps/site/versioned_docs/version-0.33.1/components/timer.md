---
title: Timer
---

# Timer

A countdown you can watch.

<Canvas name="Playground" family="timer" />
<!-- controls: Playground -->

## Against the clock

`useCountdown` measures `Date.now()`, not the number of ticks: a background tab throttles `setInterval`, and
a timer that loses time when you switch tabs is not a timer. `start`, `pause`, `reset` and the remaining
seconds are all the component is.

```tsx
const { remaining, status, start, pause, reset } = useCountdown({ duration: 90 });
```

`formatClock(remaining)` is exported too, for a header that needs the same digits in a different layout.

## Quiet by design

The digits are `role="timer"` and **not** a live region. A screen reader announcing every second is a screen
reader nobody works with; the finish is announced once, politely. If you need a tick every second, ask for it
explicitly in the app, not here.

## Rules

- **`duration` is seconds.** Fractions allowed; the display rounds up, so it never shows 00:00 while running.
- **`onComplete` fires once** per run, including a run that started from `autoStart`.
- **`controls={false}`** for a read-only display driven by the app's own state.

## Chrome

Every word on it comes from `labels`, because none of them is the library's to choose:

```tsx
<Timer duration={300} labels={{ start: 'Avvia', pause: 'Pausa', resume: 'Riprendi', reset: 'Azzera', finished: 'Tempo scaduto.', name: 'Countdown' }} />
```

`label` names the timer on screen; `labels.name` is what a screen reader hears when there is no label.
