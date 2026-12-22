---
title: Popover
---

# Popover

## Popover

## Purpose

An anchored, non-blocking surface for secondary content: filters, details, short forms. It floats over the page but does not dim it; if the user must decide before continuing, use a Dialog.

## Anatomy

| Part                           | RAC export       | Responsibility                       |
| ------------------------------ | ---------------- | ------------------------------------ |
| `Popover.Trigger`              | `DialogTrigger`  | open state and anchoring             |
| `Popover.Root`                 | `Popover`        | the positioned container             |
| `Popover.Arrow`                | `OverlayArrow`   | optional caret                       |
| `Popover.Panel`                | `Dialog`         | gives the surface its role and label |
| `Popover.Title / .Description` | `Heading / Text` | name and supporting copy             |

## Usage

```tsx

<Popover.Trigger>
  <Button emphasis='outline'>Filters</Button>
  <Popover.Root>
    <Popover.Panel>
      <Popover.Title>Filters</Popover.Title>
      <Checkbox defaultSelected>Only unread</Checkbox>
    </Popover.Panel>
  </Popover.Root>
</Popover.Trigger>;
```

<Canvas name="Playground" family="popover" />

## With an arrow

<Canvas name="WithArrow" family="popover" />

## Why DialogTrigger

React Aria 1.22 has no `PopoverTrigger`: popovers are opened by `DialogTrigger`, which is why `Popover.Trigger` is that component under a clearer name.

## Tokens

| Variable                  | Default                    |
| ------------------------- | -------------------------- |
| `--rdk-z-index-popover`   | above content, below modal |
| `--rdk-elevation-overlay` | surface shadow             |
| `--rdk-popover__panel`    | padding and border         |

## Accessibility

- Escape closes the popover and returns focus to the trigger.
- The surface is a `dialog`, so it needs a title to have a name.
- Non-modal: focus is not trapped, so the page underneath stays reachable.

## Composition recipes

**Filter panel**

```tsx
<Popover.Trigger>
  <Button>Filters</Button>
  <Popover.Root>
    <Popover.Panel>
      <Popover.Title>Filters</Popover.Title>
      <Checkbox>Only unread</Checkbox>
    </Popover.Panel>
  </Popover.Root>
</Popover.Trigger>
```

**Quick details**

```tsx
<Popover.Root>
  <Popover.Panel>
    <Popover.Title>Invoice INV-1042</Popover.Title>
    <Popover.Description>Issued 12 May</Popover.Description>
  </Popover.Panel>
</Popover.Root>
```

**Inline edit form**

```tsx
<Popover.Root>
  <Popover.Panel>
    <Form.Root onSubmit={save}>
      <TextField.Root name='name'>
        <TextField.Label>Name</TextField.Label>
        <TextField.Control />
      </TextField.Root>
    </Form.Root>
  </Popover.Panel>
</Popover.Root>
```

## Do / Don't

| Do                                | Don't                                  |
| --------------------------------- | -------------------------------------- |
| Use Popover for secondary content | Use it for a blocking decision         |
| Keep it anchored to its trigger   | Center it on screen — that is a Dialog |
| Give it a title                   | Open a bare popover with no name       |

## Related

Components/Dialog · Components/Tooltip · Components/Menu (next)
