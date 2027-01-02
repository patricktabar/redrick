---
title: Banner
---

# Banner

<!-- controls: Playground -->

## Banner

## Purpose

An in-flow message that stays until the condition changes. A Toast is transient and floats; a Banner is part of the page and can be read in order.

## Anatomy

| Part     | RAC export          | Responsibility                                                      |
| -------- | ------------------- | ------------------------------------------------------------------- |
| `Banner` | `— (own component)` | tone, emphasis, optional title/action/dismiss; role depends on tone |

## Usage

```tsx

<Banner
  tone='warning'
  title='Storage almost full'
>
  You are using 90% of your quota.
</Banner>;
```

<Canvas name="Playground" family="banner" />

`tone` is `info` (default), `success`, `warning` or `danger`. `info` is a real tone with its own blue ramp,
not the accent under another name: a default banner is a notice, and in a red theme a notice must not be red.

## Tones

`info` and `success` render `role="status"` (polite); `warning` and `danger` render `role="alert"` (assertive).

<Canvas name="Tones" family="banner" />

<Canvas name="WithTitle" family="banner" />

## Emphasis

`outline` drops the fill and keeps the tone border — for pages that already have a tinted surface.

<Canvas name="Outline" family="banner" />

## Dismissal

Dismissal is opt-in; when the message can come back, persist the decision or it will nag.

<Canvas name="Dismissible" family="banner" />

## Tokens

| Variable               | Default                |
| ---------------------- | ---------------------- |
| `--rdk-banner-bg`      | --rdk-t-subtle         |
| `--rdk-banner-border`  | --rdk-t-border         |
| `--rdk-banner-padding` | --rdk-space-300        |
| `--rdk-banner-fg`      | --rdk-color-fg-default |

## Accessibility

- Tone picks the live region role: status for info/success, alert for warning/danger.
- The dismiss button is a real button with the accessible name "Dismiss".
- Do not put focusable content in a `status` region — screen readers may announce it unexpectedly.

## Composition recipes

**Trial expiring**

```tsx
<Banner
  tone='warning'
  title='Trial ends in 5 days'
>
  Add a payment method to keep your data.
</Banner>
```

**Post-save confirmation**

```tsx
<Banner tone='success'>Invoice INV-1042 was sent.</Banner>
```

**Blocking error above a form**

```tsx
<Banner
  tone='danger'
  title='We could not save'
  dismissible
  onDismiss={clear}
>
  Check the highlighted fields.
</Banner>
```

## Do / Don't

| Do                                               | Don't                              |
| ------------------------------------------------ | ---------------------------------- |
| Keep it in the flow of the page                  | Float it over content like a toast |
| Use danger only for actionable failures          | Use danger for decoration          |
| Give a title when the body is more than one line | Bury the point in a paragraph      |

## Related

Components/Toast (next) · Components/Banner vs Toast (guides/feedback) · guides/color
