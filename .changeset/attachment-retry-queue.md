---
'@patricktabar/redrick-react': minor
---

Adds `onRetry` to `Attachment`: an `error` row now renders a retry button named `Retry <file>` beside `Remove <file>`, and while the retry uploads the same button becomes `Cancel uploading <file>` so keyboard focus stays in place. Documents the queue recipe — `DropZone` / `FileTrigger` feeding a list of `Attachment` rows with mixed states, progress, retry and removal — with a `Queue` story and an `attachment` test file.
