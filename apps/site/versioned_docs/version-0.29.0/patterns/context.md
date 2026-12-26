---
title: Context
---

# Context

The facts an agent was given, as a `DescriptionList` with a `CodeBlock` for anything structured.

```tsx
<DescriptionList.Root>
  <DescriptionList.Item>
    <DescriptionList.Term>Repository</DescriptionList.Term>
    <DescriptionList.Details>acme/web · main</DescriptionList.Details>
  </DescriptionList.Item>
  <DescriptionList.Item>
    <DescriptionList.Term>Environment</DescriptionList.Term>
    <DescriptionList.Details>
      <CodeBlock language='bash' code={'NODE_ENV=production\nREGION=eu-west-1'} />
    </DescriptionList.Details>
  </DescriptionList.Item>
</DescriptionList.Root>
```

## Why not a family

`DescriptionList` already owns the two-column geometry, and `CodeBlock` owns the printing. The only decision
left is *which* facts — and that is the product's, not the design system's.

## Rules

- **Read-only.** Context that can be edited is a form; that is `TextField` and `DescriptionList`, not this.
- **Values in mono when they are identifiers.** A branch, a region, a hash.
- **Secrets are masked by the app.** Nothing here truncates a key on its own.
