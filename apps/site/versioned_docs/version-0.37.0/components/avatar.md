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

<Canvas name="Playground" family="avatar" />

## Axes

Avatar is the clearest place to read the system's axes. Each keyword writes a `data-*` attribute on the root and the stylesheet maps it to tokens; the values are exported (`AVATAR_SIZES`, `AVATAR_TONES`, `AVATAR_VARIANTS`, `AVATAR_SHAPES`, `AVATAR_PRESENCES`) for Storybook and MCP. See `guides/axes` for the shared rule.

### `size` — a role, not a number

| Value | Box | Use for |
| --- | --- | --- |
| `xs` | 20px | the tightest stack and inline mentions |
| `sm` | 24px | dense rows: table cells, feed items |
| `md` | 32px (default) | the normal list row |
| `lg` | 40px | a card or a header beside a name |
| `xl` | 48px | a profile header |

The size sets the box, the ring width and the initials size together; do not override one of the three by hand.

### `tone` — the colour family

| Value | Meaning |
| --- | --- |
| `neutral` (default) | the quiet default; a list of avatars is not a traffic light |
| `accent` | the brand identity — the usual choice for `solid` |
| `info · success · warning · danger` | a colour family for an avatar that belongs to that family; **not** a status — put a `Status`/`Badge` next to it for "failed deploy" |

Every tone resolves to the same five values (`-solid`, `-on-solid`, `-subtle`, `-text`, `-border`), contrast-checked in both schemes. Tone is identity, not meaning.

### `variant` — which tone tokens paint the avatar

| Value | Fill | Ink | When |
| --- | --- | --- | --- |
| `subtle` (default) | `--rdk-tone-*-subtle` wash | `--rdk-tone-*-text` | lists, quiet default |
| `solid` | `--rdk-tone-*-solid` | `--rdk-tone-*-on-solid` | the single subject; the house style for `Avatar.Generated` |
| `gradient` | solid tone → page ink (`color-mix`) | `--rdk-tone-*-on-solid` | a little depth without a second colour; both ends keep the on-solid contrast |

### `shape`

`circle` for people, `rounded` for workspaces, projects and logos. Shape does not travel to the contents of an avatar — it is the outer box.

### `presence` and `state`

`presence` (`online | away | busy | offline`) draws the dot outside the circle and is announced as a word; it is a state of the person, not of the row. `data-state` (`loading | loaded | error`) is the image phase and is published by the root.


## Generated avatars

`Avatar.Generated` draws a deterministic Conway's Game of Life glyph from a `seed` (email or user id, trimmed and lowercased before hashing). Same seed and `pattern` always produce the same 11×11 grid on server and client; no image is stored or requested.

```tsx
<Avatar.Root tone='accent' variant='solid' aria-label='Ada Lovelace'>
  <Avatar.Generated seed='ada@redrick.dev' />
</Avatar.Root>
```

- `pattern`: `life-mirror` (default, the house style), `life` (free-form), `life-bloom` (denser). These are seed presets, not different automata: Conway's B3/S23 is the only rule.
- `initials`: optional overlay; without it the glyph is the whole avatar.
- The generator is frozen (`AVATAR_GENERATOR_VERSION = 1`): changing the grid, density, generations or hash is a new version, never an edit in place, or every existing avatar changes. If the identity can change, store the seed; if a permanent pin is needed, store the seed and version.
- Cells use `currentColor` (`--rdk-avatar-fg`) and the root's variant background, so the glyph follows the theme and the scheme.


## Sizes

Four roles, `md` by default. `sm` is for dense rows (table cells, feed items), `lg` and `xl` for profile headers.

<Canvas name="Sizes" family="avatar" />

## Shapes

`circle` for people, `rounded` for workspaces, projects and logos.

<Canvas name="Shapes" family="avatar" />

## States

The root publishes `data-state` so a consumer can style each phase:

| State     | Image  | Fallback         |
| --------- | ------ | ---------------- |
| `loading` | hidden | shown            |
| `loaded`  | shown  | removed from DOM |
| `error`   | hidden | shown            |

<Canvas name="Fallback" family="avatar" />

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

<Canvas name="Accessibility" family="avatar" />

## Recipes

**Team list.** Avatar beside name and role, `md`, `alt=''` because the name is right there.

<Canvas name="InContext" family="avatar" />

**Author cell.** `sm` avatar plus the author name in a table row; keep the avatar decorative so the row reads as one unit.

**Stacked reviewers.** `Avatar.Group` with an `aria-label`, and a `+3` text node after it when the list is longer than the stack.

<Canvas name="Group" family="avatar" />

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