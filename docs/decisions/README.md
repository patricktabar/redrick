# Decision records

Why the system is shaped the way it is. Each record is short on purpose: the context that forced a choice, the
choice, and what it costs.

| ADR                                                       | Decision                                                     |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| [0001](0001-react-aria-for-all-behaviour.md)              | React Aria owns behaviour, Redrick owns pixels               |
| [0002](0002-css-variables-are-the-contract.md)            | The stylesheet is the theming API                            |
| [0003](0003-subpath-packages-and-lockstep-releases.md)    | One family per subpath, five packages, one version           |
| [0004](0004-charts-are-react-named-and-token-coloured.md) | Charts are `redrick-react-charts` and read only chart tokens |
| [0005](0005-docs-are-the-definition-of-done.md)           | A family is not done until Storybook documents it            |
| [0006](0006-two-families-are-storybook-verified-only.md)  | Tree and NavigationTree are verified in Storybook, not jsdom |

An ADR is superseded, not edited: add a new record that names the old one.
