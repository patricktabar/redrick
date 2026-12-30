---
title: Artifact
---

# Artifact

The panel that holds what the model made, apart from the conversation about it.

<Canvas name="Playground" family="artifact" />
<!-- controls: Playground -->

## When it is an artifact and when it is a code block

| The answer is… | Use |
| --- | --- |
| a snippet inside a reply | `CodeBlock` on its own |
| something to keep: a file, a plan, a draft | `Artifact` |
| a whole page the model built | `Artifact` with a preview inside |

## A region with a name

The panel is `role="region"` named by its own `title`, and the title is an `h3`. An artifact that appears
beside a chat is an area of the page, not another paragraph — a screen reader can jump to it by name.

## Content decides its own padding

`Artifact.Content` adds no padding: a code block runs edge to edge, a document sets its own measure. A panel
that pads everything makes a code artifact look like a quotation.

## Height

Without `fill` the panel grows with its content. With `fill` it takes its parent's height, the header keeps
its size, and the content scrolls — which needs the parent to have a height of its own.

## Not yet

- **Streaming.** The panel does not know a file is still being written; put "Writing…" in `description` and
  disable the actions until it is whole.
