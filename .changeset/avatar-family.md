---
'@patricktabar/redrick-react': minor
---

New `Avatar` family: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback` and `Avatar.Group`.

- Sizes are roles (`sm` 24px, `md` 32px, `lg` 40px, `xl` 48px) driven by `--rdk-avatar-size`; shape is
  `circle` for people and `rounded` for workspaces.
- The root publishes `data-state` (`loading` / `loaded` / `error`): the image stays hidden until it
  loads, and the fallback (initials or an icon) shows while loading and on failure, so a broken URL
  never renders an empty box.
- `Avatar.Fallback` is always `aria-hidden` and `Avatar.Group` takes an `aria-label`, because the
  person's name belongs in the adjacent text, not in a second announcement.
- Component variables: `--rdk-avatar-size`, `--rdk-avatar-bg`, `--rdk-avatar-fg`, `--rdk-avatar-ring`.
