---
title: Agent
---

# Agent

A card that describes an agent **before** it runs: model, system prompt, the tools it may call with their input
schemas, and the shape of what it returns.

<Canvas name="Playground" family="agent" />
<!-- controls: Playground -->

## It describes, it does not run

| The question is… | The family |
| --- | --- |
| who is this agent, what may it do | `Agent` |
| what did it do during the run | [`Trace`](/docs/components/trace) |
| what did it leave behind | [`Artifact`](/docs/components/artifact), [`Commit`](/docs/components/commit) |

## Composition, not a new primitive

The tools list is our own `Disclosure.Group`: each tool opens onto its JSON Schema in a `CodeBlock`. The
model is a `Badge`, the status is a `Status`. Nothing here re-implements what already ships.

## Accessibility

The card is `role="region"` named by its own `name`. Section labels (*Instructions*, *Tools*, *Output schema*)
are real `h4`s, and the disclosure triggers are buttons with `aria-expanded` — so a screen reader can jump
between the fields of the object, not read a wall of text.

## Not yet

- **Run controls.** Starting, stopping or editing the agent is the app's UI, not this card's.
- **Schema conversion.** `tools[].schema` is JSON text; converting Zod or the AI SDK's `jsonSchema` wrapper is
  the caller's step.
- **Subagent lines.** What an agent handed off mid-run is `Trace`, not this card.

## Chrome

The three headings are the card's own words, and a product that is not English passes its own:

```tsx
<Agent name='Ritocco' instructions='…' tools={tools} labels={{ instructions: 'Istruzioni', tools: 'Strumenti', schema: 'Schema di output' }} />
```
