# Animation Specifications: Calvin Portfolio

## Overview
Smooth, performant animations using Framer Motion + Three.js.
All animations respect `prefers-reduced-motion`.

## Animation Philosophy
- **Purposeful**: Every animation guides attention
- **Performant**: 60fps target, GPU-accelerated
- **Consistent**: Same easing/timing across site
- **Subtle**: Enhance, don't distract

## Easing Functions

```typescript
const easings = {
  // Default smooth ease
  smooth: [0.4, 0, 0.2, 1],      // cubic-bezier
  
  // Entrance - slight overshoot
  entrance: [0, 0, 0.2, 1],
  
  // Exit - quick start
  exit: [0.4, 0, 1, 1],
  
  // Bounce - for playful elements
  bounce: [0.68, -0.55, 0.265, 1.55],
  
  // Spring - natural feel
  spring: { type: "spring", stiffness: 100, damping: 15 }
};
```

## Timing

| Type | Duration | Usage |
|------|----------|-------|
| Micro | 150ms | Hover, focus states |
| Fast | 200ms | Button clicks, toggles |
| Normal | 300ms | Card transitions, fades |
| Slow | 500ms | Section entrances |
| Dramatic | 800ms | Hero animations |

## Page Transitions

### Route Change
```typescript
const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3, ease: easings.smooth }
};
```

## Section Animations

### 1. Hero Entrance

**Sequence (staggered)**:
```typescript
const heroContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3
    }
  }
};

const heroItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easings.entrance }
  }
};
```

**Order**:
1. Eyebrow text (delay: 0.3s)
2. Headline line 1 (delay: 0.45s)
3. Headline line 2 (delay: 0.6s)
4. Subheadline (delay: 0.75s)
5. CTA buttons (delay: 0.9s)

### 2. Scroll Reveal (Sections)

```typescript
const scrollReveal = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easings.smooth }
  }
};

// Usage with whileInView
<motion.section
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true, margin: "-100px" }}
  variants={scrollReveal}
>
```

### 3. Staggered Grid Items

```typescript
const gridContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const gridItem = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: easings.smooth }
  }
};
```

## Micro-interactions

### Button Hover
```typescript
const buttonHover = {
  scale: 1.02,
  transition: { duration: 0.15 }
};

const buttonTap = {
  scale: 0.98
};
```

### Card Hover
```typescript
const cardHover = {
  y: -4,
  transition: { duration: 0.2, ease: easings.smooth }
};

const cardImageHover = {
  scale: 1.05,
  transition: { duration: 0.3 }
};
```

### Link Underline
```typescript
// CSS approach
.link {
  position: relative;
}

.link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: currentColor;
  transition: width 0.3s ease;
}

.link:hover::after {
  width: 100%;
}
```

## Three.js Hero Background

### Particle System
```typescript
// Optimized for performance
const particleConfig = {
  count: 50,              // Low count for performance
  size: { min: 1, max: 3 },
  color: '#3b82f6',       // Electric blue
  opacity: 0.6,
  connectionDistance: 100, // Connect particles within this range
  connectionOpacity: 0.15,
  speed: 0.2,             // Slow, subtle movement
};
```

### Mouse Interaction
```typescript
const mouseParallax = {
  strength: 0.02,         // Subtle movement
  easing: 0.1             // Smooth follow
};
```

### Fallback
```typescript
// If WebGL not available or reduced motion
const fallbackBackground = `
  background: linear-gradient(
    135deg, 
    #0a0a0a 0%, 
    #1a1a2e 50%, 
    #0a0a0a 100%
  );
`;
```

## Special Animations

### 1. Scroll Indicator (Bounce)
```typescript
const scrollIndicator = {
  animate: {
    y: [0, 8, 0],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};
```

### 2. Stats Counter
```typescript
// Animate number from 0 to target
const countUp = (target: number, duration: number = 2) => {
  return {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration }
  };
};
```

### 3. Filter Layout Shift
```typescript
// When filtering projects
const layoutShift = {
  layout: true,  // Framer Motion handles layout animation
  transition: { duration: 0.3, ease: easings.smooth }
};
```

### 4. Image Reveal
```typescript
const imageReveal = {
  hidden: { clipPath: "inset(100% 0 0 0)" },
  visible: {
    clipPath: "inset(0% 0 0 0)",
    transition: { duration: 0.8, ease: easings.smooth }
  }
};
```

## Performance Guidelines

### Do's ✅
- Use `transform` and `opacity` only
- Add `will-change` before animation, remove after
- Use `viewport={{ once: true }}` for scroll animations
- Implement `prefers-reduced-motion` check
- Lazy load Three.js component

### Don'ts ❌
- Animate `width`, `height`, `top`, `left`
- Use blur filters during scroll
- Run particles on mobile (use fallback)
- Animate more than 3 properties simultaneously

### Reduced Motion Support
```typescript
const prefersReducedMotion = 
  typeof window !== 'undefined' && 
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const animationProps = prefersReducedMotion 
  ? {} 
  : { initial, animate, transition };
```

## CMS Dashboard Animations

### Table Row Hover
```typescript
const tableRowHover = {
  backgroundColor: "rgba(59, 130, 246, 0.05)",
  transition: { duration: 0.15 }
};
```

### Modal/Drawer
```typescript
const modalOverlay = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
};

const modalContent = {
  initial: { opacity: 0, scale: 0.95, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, y: 20 },
  transition: { duration: 0.2 }
};
```

### Toast Notifications
```typescript
const toast = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 50 },
  transition: { duration: 0.3 }
};
```

## Animation Checklist

### Hero
- [ ] Staggered entrance
- [ ] Particle background
- [ ] Scroll indicator bounce

### Sections
- [ ] Scroll reveal
- [ ] Staggered grid items

### Interactions
- [ ] Button hover/tap
- [ ] Card hover
- [ ] Link underline
- [ ] Input focus

### CMS
- [ ] Table row hover
- [ ] Modal transitions
- [ ] Toast notifications
