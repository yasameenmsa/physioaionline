# Self-hosted fonts

- `/fonts/Inter-latin.woff2` — Inter variable font (latin subset), © The Inter Project Authors, SIL Open Font License 1.1.
- `/fonts/NotoSansArabic-arabic.woff2` — Noto Sans Arabic variable font (arabic subset), © The Noto Project Authors, SIL Open Font License 1.1.

Both are loaded with `next/font/local` so builds and pages do not depend on
Google Fonts being reachable at build time. Only the font for the active locale
is shipped to the browser.
