---
title: TextArea
---

# TextArea

## TextArea

## Purpose

Multi-line text input. Same parts and aria wiring as `TextField`, with a resizable box instead of a single line.

## Anatomy

| Part                   | RAC export              | Responsibility                                    |
| ---------------------- | ----------------------- | ------------------------------------------------- |
| `TextArea.Root`        | `TextField`             | context: id, validity, required                   |
| `TextArea.Label`       | `Label`                 | htmlFor wiring                                    |
| `TextArea.Control`     | `TextArea`              | id, aria-describedby, aria-invalid, aria-required |
| `TextArea.Description` | `Text slot=description` | help text                                         |
| `TextArea.Error`       | `FieldError`            | replaces the description when invalid             |

## Usage

```tsx

<TextArea.Root>
  <TextArea.Label>Notes</TextArea.Label>
  <TextArea.Control rows={4} />
  <TextArea.Description>Visible to your team only.</TextArea.Description>
</TextArea.Root>;
```

<Canvas name="Playground" family="text-area" />

## Description and error

Same rule as TextField: help text persists, errors replace it, both are referenced by `aria-describedby`.

<Canvas name="WithDescription" family="text-area" />

<Canvas name="Invalid" family="text-area" />

## States

| State         | Attribute            | Result        |
| ------------- | -------------------- | ------------- |
| focus-visible | `data-focus-visible` | 2px ring      |
| invalid       | `data-invalid`       | danger border |
| disabled      | `data-disabled`      | 50% opacity   |

<Canvas name="Disabled" family="text-area" />

## Tokens

| Variable                    | Default                    |
| --------------------------- | -------------------------- |
| `--rdk-textarea-min-height` | 80px × --rdk-scale-space   |
| `--rdk-field-control-bg`    | --rdk-color-bg-surface     |
| `--rdk-field-border`        | --rdk-color-border-default |

## Accessibility

- Textareas are resizable vertically only; horizontal resize breaks the form grid.
- Announce length limits in the description, not in the placeholder.
- Keep `rows` at 3–6; a textarea that fills the viewport hides its own actions.

## Composition recipes

**Comment editor**

```tsx
<TextArea.Root>
  <TextArea.Label>Comment</TextArea.Label>
  <TextArea.Control
    rows={4}
    placeholder='Add a note…'
  />
  <TextArea.Description>Markdown is not supported.</TextArea.Description>
</TextArea.Root>
```

**Feedback form with a limit**

```tsx
<TextArea.Root isRequired>
  <TextArea.Label>What went wrong?</TextArea.Label>
  <TextArea.Control rows={5} />
  <TextArea.Error>We need at least a sentence.</TextArea.Error>
</TextArea.Root>
```

**Read-only audit note**

```tsx
<TextArea.Root isDisabled>
  <TextArea.Label>Resolution</TextArea.Label>
  <TextArea.Control
    rows={3}
    defaultValue='Refunded on 12 May.'
  />
</TextArea.Root>
```

## Do / Don't

| Do                                     | Don't                              |
| -------------------------------------- | ---------------------------------- |
| Use `rows` to set a comfortable height | Let it grow unbounded with content |
| Resize vertically                      | Allow horizontal resize            |
| Keep the label visible above the box   | Use the placeholder as the label   |

## Related

Components/TextField · Components/Form (next) · guides/i18n
