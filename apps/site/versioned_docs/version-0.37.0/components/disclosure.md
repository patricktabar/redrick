---
title: Disclosure
---

# Disclosure

## Disclosure

## Purpose

Shows or hides one block of related content in place. Use it for FAQs, advanced settings andanything that is useful but not needed on first read; never hide required form fields behind it.

## Anatomy

| Part                 | RAC export            | Responsibility                                 |
| -------------------- | --------------------- | ---------------------------------------------- |
| `Disclosure.Root`    | `Disclosure`          | expanded state                                 |
| `Disclosure.Group`   | `DisclosureGroup`     | one or many expanded panels                    |
| `Disclosure.Heading` | `Heading`             | keeps the trigger in the heading outline       |
| `Disclosure.Trigger` | `Button slot=trigger` | `aria-expanded`, arrow rotates                 |
| `Disclosure.Actions` | `span` slot           | header actions beside the trigger              |
| `Disclosure.Panel`   | `DisclosurePanel`     | the content; RAC keeps it mounted and hides it |

## Usage

```tsx

<Disclosure.Root>
  <Disclosure.Heading>
    <Disclosure.Trigger>How is shipping calculated?</Disclosure.Trigger>
  </Disclosure.Heading>
  <Disclosure.Panel>Flat rate below 50 units, then by weight.</Disclosure.Panel>
</Disclosure.Root>;
```

<Canvas name="Playground" family="disclosure" />

## Header actions

Place `Disclosure.Actions` inside `Disclosure.Heading`, beside the trigger. Actions are siblings of the
trigger, not nested inside it: pressing them (pointer or keyboard) never expands or collapses the section, and
they keep their own tab stops after the trigger.

```tsx
<Disclosure.Root>
  <Disclosure.Heading>
    <Disclosure.Trigger>Shipping details</Disclosure.Trigger>
    <Disclosure.Actions>
      <Button size='sm' emphasis='ghost' tone='neutral'>Copy</Button>
    </Disclosure.Actions>
  </Disclosure.Heading>
  <Disclosure.Panel>Flat rate below 50 units, then by weight.</Disclosure.Panel>
</Disclosure.Root>
```

<Canvas name="HeaderActions" family="disclosure" />

Bright/dimmed header appearances are not a Disclosure prop: use `variant` for the header surface and the
action component's own emphasis for the control.

## Groups

`allowsMultipleExpanded` defaults to false: pass true for a settings panel where several sections may stay open.

<Canvas name="Group" family="disclosure" />

## Tokens

| Variable                    | Default                  |
| --------------------------- | ------------------------ |
| `--rdk-disclosure__trigger` | trigger padding and type |
| `--rdk-disclosure__panel`   | bottom padding           |
| `--rdk-color-border-subtle` | divider                  |

## Accessibility

- The trigger is a button with `aria-expanded` and `aria-controls`; the panel is a region, not removed from the DOM.
- Header actions are outside the trigger, so they do not toggle the panel and are reachable in the normal tab order.
- Collapsed panels are hidden, so tests must assert visibility rather than presence.
- Keep the trigger inside a heading so the page outline still describes the content.

## Composition recipes

**FAQ**

```tsx
<Disclosure.Root>
  <Disclosure.Heading>
    <Disclosure.Trigger>…</Disclosure.Trigger>
  </Disclosure.Heading>
  <Disclosure.Panel>…</Disclosure.Panel>
</Disclosure.Root>
```

**Accordion**

```tsx
<Disclosure.Group allowsMultipleExpanded={false}>…</Disclosure.Group>
```

**Advanced settings**

```tsx
<Disclosure.Root defaultExpanded>
  <Disclosure.Heading>
    <Disclosure.Trigger>Advanced</Disclosure.Trigger>
  </Disclosure.Heading>
  <Disclosure.Panel>…</Disclosure.Panel>
</Disclosure.Root>
```

## Do / Don't

| Do                             | Don't                                             |
| ------------------------------ | ------------------------------------------------- |
| Use it for optional detail     | Hide required fields                              |
| Group with an accordion policy | Let every section open at once in a settings page |
| Keep the label a question      | Use it as a second navigation bar                 |

## Single open

`Disclosure.Group` opens **one panel at a time** by default: opening a second closes the first.

```tsx
<Disclosure.Group>…</Disclosure.Group>                    {/* single open */}
<Disclosure.Group allowsMultipleExpanded>…</Disclosure.Group>  {/* several */}
```

The default is a decision, not an inherited one. An accordion that grows as you read it pushes the answer
you just opened below the fold; single-open keeps the page the same height while you compare answers.

Collapsed panels are `hidden`, so their links leave the tab order — a closed section that still takes
keystrokes is a keyboard trap with good intentions.

## Density and surface

Two independent switches on `Disclosure.Group`:

| Prop | Values | What changes |
| --- | --- | --- |
| `density` | `standard` (default), `condensed` | row padding: 8px block / 12px inline → 6 / 8 |
| `variant` | `plain` (default), `filled` | the header sits on the page, or on `bg-sunken` with the shared sheen |

Both are group-level: an accordion does not mix an airy row with a tight one, and it does not mix a grey
header with a white one — that reads as two different lists stacked.

Rows are **square by default** — a list of rows is a table of contents, not a stack of cards. A product that
wants rounded rows sets `--rdk-disclosure-radius` on the group; the filled header also carries the same
`data-rdk-sheen` gradient as every other filled surface, so a grey header and a filled button read as one
material.

Block and inline padding are separate numbers on purpose: block follows the type (a row is a line of text),
inline follows the container (a row is a target). Equal values on both axes turn a list into a stack of
boxes. The panel closes with the same block step, so an open answer ends where the next row begins.

The chevron is an affordance, not a label icon: it renders at `fg-muted` with a 1.75 stroke, because an
arrow at full ink becomes the loudest thing in a row whose job is to let you read the question. The 85%
rule still applies to icons that sit *beside* a label — buttons, menus, tags.

## Not yet

- **Bright/dimmed header appearances.** Surface emphasis belongs to `variant` (`plain` / `filled`) and the
  action component's own tone, not a second Disclosure appearance.

## Related

Components/Tabs · Components/Accordion (same group) · guides/forms
