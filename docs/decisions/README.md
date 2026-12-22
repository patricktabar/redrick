# Decision records

Why the system is shaped the way it is. Each record is short on purpose: the context that forced a choice, the
choice, and what it costs.

| ADR                                                        | Decision                                                              |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| [0001](0001-react-aria-for-all-behaviour.md)               | React Aria owns behaviour, Redrick owns pixels                         |
| [0002](0002-css-variables-are-the-contract.md)             | The stylesheet is the theming API                                     |
| [0003](0003-subpath-packages-and-lockstep-releases.md)     | One family per subpath, lockstep versions                             |
| [0004](0004-charts-are-react-named-and-token-coloured.md)  | Charts are `redrick-react-charts` and read only chart tokens           |
| [0005](0005-docs-are-the-definition-of-done.md)            | A family is not done until Storybook documents it                     |
| [0006](0006-two-families-are-storybook-verified-only.md)   | Tree and NavigationTree are verified in Storybook, not jsdom          |
| [0007](0007-control-borders-meet-3-to-1.md)                | Control borders and focus rings meet 3:1                              |
| [0008](0008-density-is-a-spacing-scale.md)                 | Density scales space only, never type                                 |
| [0009](0009-surface-ladder.md)                             | Background roles exist and resolve per scheme — refined by 0011       |
| [0010](0010-tones-on-tinted-surfaces.md)                   | Text on a tinted surface takes its own step                           |
| [0011](0011-five-surface-roles.md)                         | Five surface roles, spaced and tinted by the accent                    |
| [0012](0012-base-icon-set.md)                              | The base icon set is drawn, not borrowed                              |
| [0013](0013-site-deploys-after-the-release.md)             | The site deploys itself after the release, once it can be verified     |

An ADR is superseded, not edited: add a new record that names the old one.
