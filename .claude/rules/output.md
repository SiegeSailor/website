---
paths:
  - "**/export/**"
---

# Leaving Generated Output Alone

`source/export/` is git-ignored output that `next build` writes. Never edit or commit it, because the next build discards the edit. Change the input and run `npm run build` instead.
