---
'@patricktabar/redrick-react': minor
---

`TagGroup.Tag removeLabel` takes a function as well as a string. A single string is fine for one tag and wrong for
five: the multi select and multi ComboBox passed the same label to every tag, so a field holding "Idraulico" and
"Elettricista" rendered two remove buttons both named "Rimuovi il ruolo", and a screen reader listing the buttons
could not tell which was which. `removeLabel={(textValue) => `Rimuovi ${textValue}`}` names what it removes.

`Link` icons are sized like every other icon: `.rdk-link__icon > svg` now carries the same rule a button has, so an
icon child stops keeping its intrinsic 24px and growing a glyph twice the size of its own text.
