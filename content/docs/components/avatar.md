---
title: Avatar
---

# Avatar

<!-- controls: Playground -->

## Avatar

## Purpose

A face, logo or pair of initials for a person, team or workspace. Its job is recognition: it makes a list of names scannable. It is not a decorative image slot — if the picture carries meaning beyond "who this is", use a plain `<img>` with real alternative text instead.

## Anatomy

| Part              | RAC export | Responsibility                                                        |
| ----------------- | ---------- | --------------------------------------------------------------------- |
| `Avatar.Root`     | —          | size, shape and the `data-state` (`loading` / `loaded` / `error`)     |
| `Avatar.Image`    | —          | the portrait; hidden until it loads, `alt` required (may be `''`)     |
| `Avatar.Fallback` | —          | initials or an icon, `aria-hidden`, shown while loading or on failure |
| `Avatar.Generated` | —         | deterministic Conway glyph, `aria-hidden`, shown while loading or on failure |
| `Avatar.Group`    | —          | stacked avatars with a surface-coloured ring between them             |

## Usage

```tsx

<Avatar.Root>
  <Avatar.Image
    src='/avatars/ada.jpg'
    alt='Ada Lovelace'
  />
  <Avatar.Fallback>AL</Avatar.Fallback>
</Avatar.Root>;
```

Always pair an image with a fallback. A broken URL, a slow connection and a person with no photo are the same case: initials.

<!-- canvas: Playground -->

## Tone & variant

Avatar has `tone` (`accent | info | success | warning | danger | neutral`, default `neutral`) and `variant` (`subtle` default, `solid`, `gradient`). `subtle` fills with the tone wash and inks `*-text`; `solid` fills with the tone and prints `on-solid`; `gradient` runs the solid tone into the page ink, so both ends keep the on-solid contrast. A tone is identity, not status: do not tint an avatar red to mean "failed deploy" — put a status tag next to it.

## Generated avatars

`Avatar.Generated` draws a deterministic Conway's Game of Life glyph from a `seed` (email or user id, trimmed and lowercased before hashing). Same seed and `pattern` always produce the same 11×11 grid on server and client; no image is stored or requested.

```tsx
<Avatar.Root tone='accent' variant='solid' aria-label='Ada Lovelace'>
  <Avatar.Generated seed='ada@redrick.dev' />
</Avatar.Root>
```

- `pattern`: `life-mirror` (default, the house style), `life` (free-form), `life-bloom` (denser).
- `initials`: optional overlay; without it the glyph is the whole avatar.
- The generator is frozen (`AVATAR_GENERATOR_VERSION = 1`): changing the grid, density, generations or hash is a new version, never an edit in place, or every existing avatar changes. If the identity can change, store the seed; if a permanent pin is needed, store the seed and version.
- Cells use `currentColor` (`--rdk-avatar-fg`) and the root's variant background, so the glyph follows the theme and the scheme.


## Sizes

Four roles, `md` by default. `sm` is for dense rows (table cells, feed items), `lg` and `xl` for profile headers.

<!-- canvas: Sizes -->

## Shapes

`circle` for people, `rounded` for workspaces, projects and logos.

<!-- canvas: Shapes -->

## States

The root publishes `data-state` so a consumer can style each phase:

| State     | Image  | Fallback         |
| --------- | ------ | ---------------- |
| `loading` | hidden | shown            |
| `loaded`  | shown  | removed from DOM |
| `error`   | hidden | shown            |

<!-- canvas: Fallback -->

## Tokens

| Variable            | Default                          | Controls                         |
| ------------------- | -------------------------------- | -------------------------------- |
| `--rdk-avatar-size` | `var(--rdk-space-800)` (32px)    | box size, set by the size role   |
| `--rdk-avatar-bg`   | `var(--rdk-tone-neutral-subtle)` | fallback background              |
| `--rdk-avatar-fg`   | `var(--rdk-tone-neutral-text)`   | initials colour                  |
| `--rdk-avatar-ring` | `var(--rdk-color-bg-surface)`    | the ring between stacked avatars |

Set `--rdk-avatar-ring` to the surface the group sits on; on a canvas-coloured page that is the canvas, not the card.

## Accessibility

- `Avatar.Image` requires `alt`. Use the person's name when the avatar stands alone, and `alt=''` when the adjacent text already names them — a name announced twice is noise.
- `Avatar.Fallback` is always `aria-hidden`: initials are a visual stand-in, not an accessible name.
- `Avatar.Group` takes an `aria-label` (`role='group'`), so "Reviewers" is announced once for the stack.

<!-- canvas: Accessibility -->

## Recipes

**Team list.** Avatar beside name and role, `md`, `alt=''` because the name is right there.

<!-- canvas: InContext -->

**Author cell.** `sm` avatar plus the author name in a table row; keep the avatar decorative so the row reads as one unit.

**Stacked reviewers.** `Avatar.Group` with an `aria-label`, and a `+3` text node after it when the list is longer than the stack.

<!-- canvas: Group -->

## Do / Don't

- **Do** use initials as the fallback for a person, a monogram for a workspace.
- **Don't** ship an avatar with no fallback: a failed URL then renders an empty box.
- **Do** use `sm` in dense rows so the row height is set by the text, not the image.
- **Don't** put buttons inside `Avatar.Root`; wrap the avatar in its own `Button` or `Link` if it needs to be clickable.
- **Don't** use an avatar as the only carrier of a name in a screen-reader context — the text has to exist somewhere.

## Related

- `Skeleton` — the loading placeholder an avatar replaces once the person is known.
- `TagGroup` — for the status that belongs next to a person, not on their face.
- `Typography` — names and roles use text roles, never ad-hoc sizes.
- `guides/accessibility` — decorative images versus meaningful ones.