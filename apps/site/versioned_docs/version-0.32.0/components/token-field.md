---
title: TokenField
---

# TokenField

## TokenField

## Purpose

A text field that holds a set of discrete values — recipients, tags, filters — where each value is a token. Use it instead of a comma-separated text field whenever the values are entities.

## Anatomy

| Part               | RAC export   | Responsibility                                 |
| ------------------ | ------------ | ---------------------------------------------- |
| `TokenField.Root`  | `TokenField` | collection of tokens plus the input            |
| `TokenField.Label` | `Label`      | names the field                                |
| `TokenField.Input` | `TokenInput` | flex row that wraps tokens and keeps the caret |
| `TokenField.Token` | `Token`      | one value, removable with Backspace            |

## Usage

```tsx

<TokenField.Root aria-label='Recipients'>
  <TokenField.Label>Recipients</TokenField.Label>
  <TokenField.Input>{(token) => <TokenField.Token>{token}</TokenField.Token>}</TokenField.Input>
</TokenField.Root>;
```

<Canvas name="Playground" family="token-field" />

## Contract

The input's render function must return an element — RAC builds the token list from the collection you pass to the root, and the wrapper only owns the shell, the label and the token chrome. Token content is the consumer's data.

## Tokens

| Variable                   | Default                 |
| -------------------------- | ----------------------- |
| `--rdk-token-field__input` | border, padding, wrap   |
| `--rdk-token-field__token` | pill radius and padding |

## Accessibility

- Tokens are focusable and removable with Backspace; the input keeps `role=textbox` semantics.
- Announce limits (max recipients) in the label, not in an error after the fact.
- Removal must be undoable: a token is often the only record of a choice.

## Composition recipes

**Email recipients**

````tsx
<TokenField.Root aria-label="To"><TokenField.Input>{renderToken}</TokenField.Input></TokenField.Root>```

**Filter values**

```tsx
<TokenField.Root aria-label="Status" selectionMode="multiple">…</TokenField.Root>```

**Tags editor**

```tsx
<TokenField.Root aria-label="Tags">…</TokenField.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for entity values | Use it for free-form text |
| Show the count limit up front | Fail at submit |
| Let Backspace remove a token | Require a click on a tiny cross |

## Related

Components/TagGroup · Components/SearchField · guides/forms
````
