---
title: Stack trace
---

# Stack trace

A stack trace is a `Disclosure` over a `CodeBlock`: the frame that matters, closed, with the rest behind one
click.

```tsx
<Disclosure.Root>
  <Disclosure.Heading>
    <Disclosure.Trigger>TypeError: cannot read property 'id' of undefined</Disclosure.Trigger>
  </Disclosure.Heading>
  <Disclosure.Panel>
    <CodeBlock language='ts' code={trace} showLineNumbers />
  </Disclosure.Panel>
</Disclosure.Root>
```

## Why not a family

Nothing here is decided by us: the disclosure, the code block and the heading already exist, and a family
would only rename their composition. A pattern page is cheaper and stays true when either of the two changes.

## Rules

- **The first frame is the title.** A stack trace folded to the frame the reader cares about is a stack trace
  someone will open.
- **`showLineNumbers` on.** A trace is quoted in reviews; numbers are how it is quoted.
- **Monospace and no wrapping.** A wrapped stack frame is unreadable; let the block scroll.
