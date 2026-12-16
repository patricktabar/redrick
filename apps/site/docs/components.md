---
title: Components
sidebar_position: 2
---

Every family is a namespace of parts, and every part has one job: a `Root` that owns state, parts that
compose into a surface, and parts that are chrome.

Components are documented with **real content** — product screens, not `foo/bar` — because a component that
only looks right with lorem ipsum is a component that has not been designed yet.

```tsx
<Dialog.Root>
  <Dialog.Trigger asChild>
    <Button emphasis='solid'>Apri</Button>
  </Dialog.Trigger>
  <Dialog.Overlay>
    <Dialog.Panel size='md' dividers>
      <Dialog.Header><Dialog.Title>Rinomina</Dialog.Title></Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close>Annulla</Dialog.Close>
        <Button emphasis='solid'>Salva</Button>
      </Dialog.Footer>
    </Dialog.Panel>
  </Dialog.Overlay>
</Dialog.Root>
```

The gallery is generated from the same catalogue the MCP server reads, so a family cannot be shipped,
documented and unlisted at the same time.
