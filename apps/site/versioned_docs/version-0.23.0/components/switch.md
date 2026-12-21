---
title: Switch
---

# Switch

## Switch

## Purpose

Toggles a setting that takes effect immediately. For choices that require a Save action, use a Checkbox; for choosing between options, use Radio.

## Anatomy

| Part      | RAC export | Responsibility                                    |
| --------- | ---------- | ------------------------------------------------- |
| `Switch`  | `Switch`   | label, track and thumb; publishes `data-selected` |
| `__track` | `—`        | pill background                                   |
| `__thumb` | `—`        | moves on `data-selected`                          |

## Usage

```tsx

<Switch defaultSelected>Email notifications</Switch>;
```

<Canvas name="Playground" family="switch" />

## States

| State         | Attribute            | Result                                              |
| ------------- | -------------------- | --------------------------------------------------- |
| on            | `data-selected`      | track fills with the accent solid, thumb translates |
| focus-visible | `data-focus-visible` | ring on the track                                   |
| disabled      | `data-disabled`      | 50% opacity                                         |

<Canvas name="Checked" family="switch" />

<Canvas name="Disabled" family="switch" />

## Sizes

<Canvas name="Sizes" family="switch" />

## Tokens

| Variable               | Default                  |
| ---------------------- | ------------------------ |
| `--rdk-switch-track-w` | 36px × --rdk-scale-space |
| `--rdk-switch-thumb`   | 16px × --rdk-scale-space |
| `--rdk-switch-bg-on`   | --rdk-tone-accent-solid  |

## Accessibility

- RAC renders a real checkbox input with `role="switch"`; Space toggles it.
- The thumb translation is the only motion; it is disabled under `prefers-reduced-motion`.
- Always give a label — an unlabelled switch is indistinguishable from a checkbox to AT.

## Composition recipes

**Settings row**

```tsx
<div style={{ display: 'flex', justifyContent: 'space-between' }}>
  <span>Two-factor authentication</span>
  <Switch
    aria-label='Two-factor authentication'
    defaultSelected
  />
</div>
```

**Filter toggle**

```tsx
<Switch
  size='sm'
  defaultSelected
>
  Only unread
</Switch>
```

**Dependent setting**

```tsx
<Switch isDisabled>Sync to mobile</Switch>
```

## Do / Don't

| Do                                              | Don't                                  |
| ----------------------------------------------- | -------------------------------------- |
| Use Switch for immediate effect                 | Use it inside a form that needs a Save |
| Keep the label to the right of the track        | Put the label above with a wide gap    |
| Use `aria-label` when there is no visible label | Leave it unlabelled                    |

## Related

Components/Checkbox · Components/Radio (next) · guides/motion
