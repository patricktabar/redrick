---
title: Skeleton
---

# Skeleton

## Skeleton

## Purpose

A shape that stands in for content that is still loading. Its job is to keep the layout stable, not to entertain: use it when the shape of the result is known and the wait is short.

## Anatomy

| Part       | RAC export | Responsibility                                               |
| ---------- | ---------- | ------------------------------------------------------------ |
| `Skeleton` | `—`        | decorative placeholder; `lines`, `width`, `height`, `radius` |

## Usage

```tsx

<Skeleton lines={3} />;
```

<Canvas name="Playground" family="skeleton" />

## Paragraph

The last line is shortened to 60% so the block does not read as a filled box.

<Canvas name="Paragraph" family="skeleton" />

## Card and avatar

<Canvas name="Card" family="skeleton" />

<Canvas name="Avatar" family="skeleton" />

## Tokens

| Variable               | Default                             |
| ---------------------- | ----------------------------------- |
| `--rdk-skeleton__line` | height, radius and shimmer gradient |

## Accessibility

- Skeletons are `aria-hidden` — they carry no information, so they must not be announced.
- Put `aria-busy` on the region that is loading and give it an accessible label.
- After ~2 s of waiting, prefer a visible spinner plus text: a skeleton that never resolves reads as broken.

## Composition recipes

**Table loading**

````tsx
<div aria-busy="true" aria-label="Loading invoices">
  <Skeleton lines={5} />
</div>```

**Card placeholder**

```tsx
<Skeleton height="120px" radius="surface" />
<Skeleton lines={2} />```

**Avatar**

```tsx
<Skeleton width="40px" height="40px" radius="pill" />```

## Do / Don't

| Do | Don't |
| --- | --- |
| Match the real layout | Use a skeleton for a shape you cannot predict |
| Hide it from AT | Give the skeleton a label |
| Show it briefly | Leave it up while an error is displayed |

## Circles

`shape='circle'` with a `size` is the avatar placeholder — one block, square by construction. It is a
different shape rather than a different radius: a rectangle with `border-radius: 50%` stops looking like a
circle the moment it is not square, which is exactly what happens when a line skeleton is reused for a face.

```tsx
<Skeleton shape='circle' size='32px' />
```

Sizes follow the avatar ladder people already use — 16, 24, 32, 48 — so a placeholder can be swapped for the
real face without the row moving.

## Not yet

- **Circle.** Lines and blocks exist; an avatar-shaped circle does not.

## Related

Components/ProgressBar · Components/Spinner (next) · guides/loading
````
