# Assets List: Calvin Portfolio

## Images Needed

### Profile/About
| Asset | Type | Size | Notes |
|-------|------|------|-------|
| profile-photo.jpg | Photo | 400x400px | Professional headshot, circular crop |
| about-background.jpg | Background | 1920x1080px | Optional abstract texture |

### Projects (Dummy Data - Replace Later)
| Asset | Type | Size | Project |
|-------|------|------|---------|
| project-sentiment.jpg | Screenshot | 1200x675px (16:9) | Sentiment Analysis API |
| project-chatbot.jpg | Screenshot | 1200x675px | AI Chatbot |
| project-recommendation.jpg | Screenshot | 1200x675px | Recommendation Engine |
| project-vision.jpg | Screenshot | 1200x675px | Computer Vision App |
| project-dashboard.jpg | Screenshot | 1200x675px | Analytics Dashboard |
| project-api.jpg | Screenshot | 1200x675px | REST API Service |

### Placeholder Strategy
Until real projects ready, use:
- Gradient placeholders: `https://placehold.co/1200x675/1a1a2e/3b82f6?text=Project+Name`
- Or Unsplash tech images with overlay

## Icons

### Source
- **Lucide React** (primary icon library)
- **Custom SVG** for brand elements

### Icons Needed

#### Navigation
- Home
- User (About)
- Briefcase (Projects)
- Wrench (Skills)
- Mail (Contact)

#### Social
- Github
- Linkedin
- Twitter (optional)
- Mail

#### UI Elements
- Menu (hamburger)
- X (close)
- ChevronDown (scroll indicator)
- ArrowRight (links)
- ArrowUpRight (external links)
- ExternalLink
- Download (resume)

#### CMS
- LayoutDashboard
- Folder (Projects)
- Wrench (Skills)
- User (About)
- Settings
- LogOut
- Plus (add)
- Pencil (edit)
- Trash2 (delete)
- Search
- Filter
- MoreVertical

#### Skills/Technologies
Use emoji or simple icons:
- ⚡ Lightning (performance)
- 🐍 Snake (Python)
- ⚛️ Atom (React)
- 🗄️ Database
- 🐳 Whale (Docker)
- 🧠 Brain (AI)
- 📊 Chart (Data)
- 🤖 Robot (ML)

## Fonts

### Google Fonts
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

### Font Weights
- Inter: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- JetBrains Mono: 400, 500

## Colors (CSS Variables)

```css
:root {
  /* Backgrounds */
  --bg-primary: #0a0a0a;
  --bg-secondary: #111111;
  --bg-tertiary: #1a1a1a;
  
  /* Text */
  --text-primary: #ffffff;
  --text-secondary: #888888;
  --text-muted: #666666;
  
  /* Accents */
  --accent-blue: #3b82f6;
  --accent-cyan: #06b6d4;
  --accent-purple: #8b5cf6;
  
  /* Borders */
  --border-default: #222222;
  --border-hover: #333333;
  --border-accent: rgba(59, 130, 246, 0.3);
  
  /* Status */
  --success: #22c55e;
  --warning: #f59e0b;
  --error: #ef4444;
}
```

## Favicon

| Size | Purpose |
|------|---------|
| 16x16 | Browser tab |
| 32x32 | Browser tab (retina) |
| 180x180 | Apple touch icon |
| 192x192 | Android icon |
| 512x512 | PWA icon |

### Design
- Simple "C" lettermark
- Dark background (#0a0a0a)
- Blue accent (#3b82f6)

## Open Graph / Social

```html
<meta property="og:title" content="Calvin Andrean - AI Engineer">
<meta property="og:description" content="Software Engineer specializing in AI and intelligent systems">
<meta property="og:image" content="/og-image.jpg">
<meta property="og:type" content="website">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Calvin Andrean - AI Engineer">
<meta name="twitter:description" content="Software Engineer specializing in AI">
<meta name="twitter:image" content="/og-image.jpg">
```

### OG Image Specs
- Size: 1200x630px
- Design: Name + title + subtle gradient background
- Format: JPG or PNG

## File Structure

```
public/
├── fonts/              # Self-hosted fonts (optional)
├── images/
│   ├── profile.jpg
│   ├── projects/
│   │   ├── project-1.jpg
│   │   ├── project-2.jpg
│   │   └── ...
│   └── og-image.jpg
├── favicon.ico
├── favicon-16x16.png
├── favicon-32x32.png
├── apple-touch-icon.png
└── manifest.json       # PWA manifest
```

## CMS Uploads

Backend will handle:
- Project image uploads (max 5MB)
- Automatic resizing (1200x675 thumbnail)
- WebP conversion for optimization
- Storage in `uploads/projects/`

## CDN Strategy

For production:
- Images: Cloudinary or similar
- Fonts: Google Fonts CDN
- Icons: Lucide (bundled)
