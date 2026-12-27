---
'@patricktabar/redrick-react': patch
---

SpeechInput: the microphone is Lucide's `Mic` mark, not a capsule and an arc drawn in CSS.

The drawn one was a 7×11 lozenge with a 5px arc under it and no stem: at 16px it read as a lozenge with a
smile. `IconMic` joins the internal set (`makeIcon(Mic)`), the button renders it at `md` (16px) or `sm` (12px)
for the small button, and the `.rdk-speech__mic::after` drawing is gone.
