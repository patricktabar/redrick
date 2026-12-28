---
title: Comment
---

# Comment

One voice in a thread.

<Canvas name="Playground" family="comment" />
<!-- controls: Playground -->

## Deletion is a state

`isDeleted` keeps the node and replaces the body with "This comment was deleted." Removing the node instead
erases the answers underneath it and turns a conversation into a riddle.

## The avatar aligns with the first line

The grid is `auto | 1fr`: the face and the text start on the same baseline, and the body keeps a 68ch measure
whatever the container is. Nesting is one level — `replies` puts a rail to the left and stops there.

## Rules

- **The app owns relative time.** `time` is a node; format it with `formatRelativeTime` and its `now`, not in
  the render path of the comment.
- **`role` is a word, not a colour.** "Owner" beside the name; the avatar stays a face.
- **Actions are buttons, not icons on hover.** A reply nobody can find is a reply nobody sends.

## Chrome

A deleted comment's tombstone is a string a product should own:

```tsx
<Comment author={author} isDeleted labels={{ deleted: 'Questo commento è stato eliminato.' }} />
```
