---
title: Keyboard
---

# Keyboard

## Keyboard

## Purpose

Renders a key or shortcut as a keycap. Use it inside menus, tooltips and empty states so keyboard hints look the same everywhere.

## Anatomy

| Part       | RAC export | Responsibility                             |
| ---------- | ---------- | ------------------------------------------ |
| `Keyboard` | `Keyboard` | the keycap; `size` sets padding and height |

## Usage

```tsx

<Keyboard>⌘ K</Keyboard>;
```

<Canvas name="Playground" family="keyboard" />

## Shortcuts

Read the whole string as one keycap; the glyphs are the platform's, not ours.

<Canvas name="Shortcuts" family="keyboard" />

## Tokens

| Variable    | Default                        |
| ----------- | ------------------------------ |
| `--rdk-kbd` | keycap border, radius and type |

## Accessibility

- The element is a `<kbd>`; screen readers announce it as keyboard input.
- Write the shortcut the platform actually uses — do not translate ⌘ to Ctrl on every OS.
- Keyboard hints supplement a visible label; they never replace it.

## Composition recipes

**Command palette hint**

````tsx
<Keyboard>⌘ K</Keyboard>```

**Menu shortcut**

```tsx
<Menu.Item id="save" textValue="Save">Save <Keyboard>⌘ S</Keyboard></Menu.Item>```

**Empty state**

```tsx
Press <Keyboard>N</Keyboard> to create your first project.```

## Do / Don't

| Do | Don't |
| --- | --- |
| Match the platform | Invent glyphs |
| Keep it small | Set your own font size |
| Use it for real bindings | Show shortcuts that do not exist yet |

## Related

Components/Menu · Components/Tooltip · guides/i18n
````
