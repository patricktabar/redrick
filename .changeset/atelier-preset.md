---
'@patricktabar/redrick-tokens': minor
---

Adds **Atelier**: a warm paper-and-terracotta theme family (neutral `#887052`, accent `#c25e3e`, olive
success `#7a8a3c`), in light and dark. The library is now 26 audited variants across 13 families.

```
import '@patricktabar/redrick-tokens/themes/atelier-light.css';
document.documentElement.dataset.rdkTheme = 'atelier-light';
```

Every preset also gains `color.overlay`, which the theme block previously left to `:root`.
