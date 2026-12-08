# @patricktabar/redrick-formats

Number, date and text formatting that matches what the components do — the same functions the data
table cells, metrics cards and tooltips call internally, exposed so your own markup does not drift from
the library's.

```bash
pnpm add @patricktabar/redrick-formats
```

```ts
import { formatNumber, formatCurrency, formatCompact, formatRelativeTime } from '@patricktabar/redrick-formats';

formatNumber(12480);                       // "12,480"
formatCurrency(12480, { currency: 'EUR' }); // "€12,480.00"
formatCompact(1_240_000);                  // "1.2M"
formatRelativeTime(new Date(Date.now() - 3_600_000)); // "1 hour ago"
```

Built on `Intl`, so a locale and a currency are arguments rather than a rewrite. There is no state and
no React dependency: it works in a server component, a test or a script.

## Pairs with

`@patricktabar/redrick-data-table` and `@patricktabar/redrick-react-charts` — both call these functions for their cells and tooltips, so your markup and theirs format the same way.

---

Part of Redrick. MIT.
