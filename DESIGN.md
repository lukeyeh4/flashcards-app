# Design

Source of truth for visual design. **Editing rule:** keep entries short — rules, values, and where they live. No prose, no rationale unless it prevents a mistake.

## Principles
- Minimal first: start bare, add elements only when needed.
- Content over chrome: the flashcard shows only its side's text.
- One primary (dark) action per view.
- Every control is a real `<button>`/`<a>`, keyboard-usable, ≥44px tall.
- Respect `prefers-reduced-motion`.

## Palette (Tailwind `neutral`; no accent yet)
| Role | Token | Hex |
|---|---|---|
| Text | `neutral-900` | #171717 |
| Text, secondary | `neutral-600` | #525252 |
| Primary action | `neutral-800` | #262626 |
| Border | `neutral-300` | #D4D4D4 |
| Divider | `neutral-200` | #E5E5E5 |
| Hover / selected | `neutral-100` | #F5F5F5 |
| Surface | `white` | #FFFFFF |
| Focus-page background | `neutral-50` | #FAFAFA |

## Type
- Font: Inter, falls back to system sans.
- Page title: `text-3xl font-bold`. Study heading: `font-semibold`.
- Flashcard text: `text-3xl sm:text-4xl font-medium`, centered.
- Eyebrow label: `text-xs font-semibold uppercase tracking-wide neutral-600`.

## Shape
| Element | Radius | Border | Shadow |
|---|---|---|---|
| Button | `rounded-lg` | 1px `neutral-300` (secondary) | — |
| Card / panel | `rounded-xl` | 1px `neutral-300` | — |
| Flashcard | `rounded-2xl` | 1px `neutral-300` | `shadow-sm` |
| Menu button | `rounded-md` | 1px `neutral-300`; no caret | — |
| Menu | `rounded-xl` | 1px `neutral-300` | `shadow-lg` |
| Menu item | `rounded-md` | — | — |
| Tag | `rounded-full` | — | — |

## Sizing
- Flashcard: 3:2 aspect, max width 672px (`max-w-2xl`); grows taller only if text overflows.
- Buttons: `h-11` default.

## Components
- `src/components/ui.ts`: `btnPrimary`, `btnSecondary`, `card`, `eyebrow`, `tag`.
- `src/components/Dropdown.tsx`: menu button; `menuItemClass`, `menuLabelClass`.
