# Site Quality Gates

The public homepage's visual design and runtime experience are intentionally
kept separate from its repository quality checks. These gates validate source
integrity without rewriting the design, background effects, audio engine,
analytics integration, or responsive layout.

## Automated checks

- HTML document metadata, language, viewport, duplicate IDs, local links,
  anchors, image alternative text, and form labels.
- JavaScript syntax, JSON/JSONC parsing, CSS local assets, reduced-motion
  support, and phone breakpoint presence.
- Canonical sitemap entries, duplicate URLs, local destination files, and the
  robots.txt sitemap declaration.
- Required homepage runtime scripts, Umami integration, audio-engine contract,
  and background animation lifecycle.
- Mirrored homepage files remain byte-for-byte aligned.
- Source asset budgets prevent accidental growth in the homepage's primary
  HTML, linked CSS, and linked JavaScript.

## Source asset budgets

| Group | Maximum source size |
| --- | ---: |
| Homepage HTML | 140 KiB |
| Linked local CSS | 320 KiB |
| Linked local JavaScript | 200 KiB |

These are repository guardrails, not measurements of compressed transfer size,
render time, or Core Web Vitals. They must not be presented as a Lighthouse
score or a field-performance result.

## Real-user performance targets

Measure mobile and desktop separately using field data and the 75th percentile:

- LCP: 2.5 seconds or less.
- INP: 200 milliseconds or less.
- CLS: 0.1 or less.

A passing source check does not prove these targets are met. Use PageSpeed
Insights / Chrome UX Report data and repeat measurements after meaningful
changes.

## Change policy

Do not remove or replace the existing visual theme, background canvas,
generated audio/radio behavior, analytics, or mobile/desktop layout as a
shortcut to satisfy a quality gate. Performance improvements must be supported
by measurements and preserve the established experience.
