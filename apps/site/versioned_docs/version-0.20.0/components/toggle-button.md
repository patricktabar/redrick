---
title: ToggleButton
---

# ToggleButton

<!-- controls: Playground -->

## ToggleButton

## Purpose

A button that stays pressed. Use it for formatting or filters that apply immediately; use Checkbox for form values, and Tab for switching panels.

## Anatomy

| Part                | RAC export          | Responsibility                             |
| ------------------- | ------------------- | ------------------------------------------ |
| `ToggleButton`      | `ToggleButton`      | `aria-pressed`, publishes `data-selected`  |
| `ToggleButtonGroup` | `ToggleButtonGroup` | single or multiple selection, roving focus |

## Usage

```tsx

<ToggleButtonGroup
  selectionMode='single'
  aria-label='Alignment'
  defaultSelectedKeys={['left']}
>
  <ToggleButton id='left'>Left</ToggleButton>
  <ToggleButton id='center'>Center</ToggleButton>
</ToggleButtonGroup>;
```

<Canvas name="Playground" family="toggle-button" />

## States

| State         | Attribute            | Result                  |
| ------------- | -------------------- | ----------------------- |
| pressed       | `data-selected`      | soft fill + tone border |
| hover         | `data-hovered`       | one step darker         |
| focus-visible | `data-focus-visible` | 2px ring                |
| disabled      | `data-disabled`      | 50% opacity             |

<Canvas name="Selected" family="toggle-button" />

<Canvas name="Disabled" family="toggle-button" />

## Groups

Single-select groups behave like a radio set with arrow-key navigation; multi-select like checkboxes.

<Canvas name="Group" family="toggle-button" />

<Canvas name="Multi" family="toggle-button" />

## Tokens

| Variable              | Default                     |
| --------------------- | --------------------------- |
| `--rdk-button-bg`     | --rdk-t-subtle when pressed |
| `--rdk-button-border` | --rdk-t-border              |
| `--rdk-button-fg`     | --rdk-t-text                |

## Accessibility

- State is exposed as `aria-pressed`, so screen readers announce pressed/not pressed.
- Arrow keys move focus inside a group; Space toggles the focused button.
- Never use a ToggleButton for a one-time action — that is a Button.

## Composition recipes

**Text alignment**

```tsx
<ToggleButtonGroup
  selectionMode='single'
  aria-label='Alignment'
>
  <ToggleButton id='left'>Left</ToggleButton>
  <ToggleButton id='center'>Center</ToggleButton>
</ToggleButtonGroup>
```

**Filters**

```tsx
<ToggleButtonGroup
  selectionMode='multiple'
  aria-label='Filters'
>
  <ToggleButton id='unread'>Unread</ToggleButton>
  <ToggleButton id='mine'>Mine</ToggleButton>
</ToggleButtonGroup>
```

**Size selector**

```tsx
<ToggleButtonGroup
  selectionMode='single'
  aria-label='Size'
>
  <ToggleButton id='s'>S</ToggleButton>
  <ToggleButton
    id='m'
    defaultSelected
  >
    M
  </ToggleButton>
</ToggleButtonGroup>
```

## Do / Don't

| Do                          | Don't                                         |
| --------------------------- | --------------------------------------------- |
| Group related toggles       | Use standalone toggles for related state      |
| Keep the label short        | Put a sentence inside a toggle                |
| Preselect the current state | Start a formatting group with nothing applied |

## Related

Components/Button · Components/Checkbox · Components/Tabs (next)
