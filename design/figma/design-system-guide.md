# Calvin Portfolio Figma Design System Guide

This guide contains all the design tokens and components for the Calvin Portfolio website.

## Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Deep Black | `#0a0a0a` | Background primary |
| Pure White | `#ffffff` | Text primary, accents |
| Soft Gray | `#888888` | Text secondary |
| Light Gray | `#e5e5e5` | Borders, dividers |

### Accent Colors
| Name | Hex | Usage |
|------|-----|-------|
| Electric Blue | `#3b82f6` | Links, buttons, highlights |
| Neon Cyan | `#06b6d4` | Gradients, hover states |
| Purple Glow | `#8b5cf6` | Special accents, AI theme |

### Gradients
```css
/* Hero background gradient */
hero-gradient: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%);

/* Accent gradient */
accent-gradient: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%);

/* Glow effect */
glow: radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%);
```

## Typography

### Font Family
- **Primary**: `Inter` (Google Fonts)
- **Monospace**: `JetBrains Mono` (for code/tech elements)

### Type Scale
| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| Display | 72px / 4.5rem | 700 | 1.1 | Hero headline |
| H1 | 48px / 3rem | 700 | 1.2 | Section titles |
| H2 | 36px / 2.25rem | 600 | 1.3 | Subsection titles |
| H3 | 24px / 1.5rem | 600 | 1.4 | Card titles |
| Body Large | 20px / 1.25rem | 400 | 1.6 | Lead paragraphs |
| Body | 16px / 1rem | 400 | 1.6 | Regular text |
| Small | 14px / 0.875rem | 400 | 1.5 | Captions, meta |
| Tiny | 12px / 0.75rem | 500 | 1.4 | Labels, tags |

### Typography Patterns
- Headlines: Bold, tight letter-spacing (-0.02em)
- Body: Normal weight, comfortable line-height
- Code/tech: JetBrains Mono, slightly smaller

## Spacing System

### Base Unit: 4px

| Token | Value | Usage |
|-------|-------|-------|
| space-1 | 4px | Tight gaps |
| space-2 | 8px | Inline spacing |
| space-3 | 12px | Small padding |
| space-4 | 16px | Default padding |
| space-6 | 24px | Section gaps |
| space-8 | 32px | Large gaps |
| space-12 | 48px | Section padding |
| space-16 | 64px | Major sections |
| space-20 | 80px | Hero spacing |
| space-24 | 96px | Page sections |

### Container
- Max width: 1280px
- Padding: 24px (mobile), 48px (desktop)

## Component Library

### Buttons

**Primary Button**
```
Background: #3b82f6
Text: #ffffff
Padding: 12px 24px
Border-radius: 8px
Font-weight: 500
Hover: brightness(1.1), scale(1.02)
Transition: all 0.2s ease
```

**Secondary Button**
```
Background: transparent
Border: 1px solid #e5e5e5
Text: #ffffff
Padding: 12px 24px
Border-radius: 8px
Hover: background rgba(255,255,255,0.1)
```

**Ghost Button**
```
Background: transparent
Text: #888888
Padding: 8px 16px
Hover: text #ffffff
```

### Cards

**Project Card**
```
Background: #111111
Border: 1px solid #222222
Border-radius: 16px
Padding: 0 (image bleeds)
Overflow: hidden
Hover: border-color #3b82f6, translateY(-4px)
Shadow on hover: 0 20px 40px rgba(0,0,0,0.3)
```

**Skill Card**
```
Background: transparent
Border: 1px solid #333333
Border-radius: 12px
Padding: 24px
Hover: border-color #3b82f6
```

### Tags

**Category Tag**
```
Background: rgba(59,130,246,0.1)
Border: 1px solid rgba(59,130,246,0.3)
Text: #3b82f6
Padding: 4px 12px
Border-radius: 20px
Font-size: 12px
```

**Tech Tag**
```
Background: #1a1a1a
Text: #888888
Padding: 4px 10px
Border-radius: 4px
Font-size: 12px
Font-family: JetBrains Mono
```

## Layout Patterns

### Section Structure
```
Section
├── Container (max-w-7xl, mx-auto)
│   ├── Section Header (optional)
│   │   ├── Eyebrow text (small, uppercase, accent)
│   │   ├── Title (large, bold)
│   │   └── Description (body, muted)
│   └── Content
└── Background (optional gradient/effect)
```

### Grid Systems
- **Projects**: 2 columns (desktop), 1 column (mobile)
- **Skills**: 3 columns (desktop), 2 columns (tablet), 1 column (mobile)
- **Stats**: 4 columns (desktop), 2 columns (mobile)

## Dark Mode (Default)

This design is dark-first:
- Background: Deep blacks (#0a0a0a, #111111)
- Text: White to gray gradient
- Accents: Blue/cyan/purple glows

## Accessibility

- Minimum contrast ratio: 4.5:1
- Focus states: 2px outline, offset 2px
- Reduced motion: Respect prefers-reduced-motion
