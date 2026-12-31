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

## Emphasis & tone

Avatar has no emphasis or tone axes. Its background comes from the neutral tone (`--rdk-avatar-bg`, `--rdk-avatar-fg`) because initials are content, not a status signal. Do not tint an avatar red to mean "failed deploy" — put a status tag next to it.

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
