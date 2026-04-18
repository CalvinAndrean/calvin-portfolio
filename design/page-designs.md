# Page Designs: Calvin Portfolio

## 1. Hero Section

### Layout
- Full viewport height (100vh)
- Centered content
- Animated background layer (behind content)

### Content
```
[Eyebrow - small, uppercase, cyan]
"SOFTWARE ENGINEER → AI ENGINEER"

[Headline - large, bold]
"Hi, I'm Calvin"
"I build intelligent systems"

[Subheadline - body, muted]
"Transforming ideas into AI-powered solutions"

[CTA Buttons]
[View My Work] [Get In Touch]

[Scroll indicator - bottom center]
Animated arrow bouncing
```

### Background Animation (Three.js)
- Floating particles (connected by lines)
- Color: Blue/cyan gradient
- Density: Sparse (performance)
- Interaction: Subtle mouse parallax
- Fallback: CSS gradient for mobile/low-power

### Animations
- **Entrance**: 
  - Eyebrow: fade in + slide up (0.3s delay)
  - Headline: fade in + slide up (0.5s delay, stagger words)
  - Subheadline: fade in (0.7s delay)
  - Buttons: fade in + slide up (0.9s delay)
- **Background**: Continuous subtle particle movement
- **Scroll indicator**: Infinite bounce animation

---

## 2. About Section

### Layout
- Two columns on desktop (40% image, 60% text)
- Single column on mobile

### Content
```
[Eyebrow]
"ABOUT ME"

[Headline]
"Passionate about AI and clean code"

[Body Text]
"I'm a software engineer with a growing focus on AI engineering. 
With experience in building scalable systems, I'm now channeling 
that expertise into creating intelligent solutions."

[Stats Row]
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│ 5+      │ │ 20+     │ │ 3+      │ │ 100%    │
│ Years   │ │ Projects│ │ AI/ML   │ │ Passion │
│ Exp     │ │ Done    │ │ Focus   │ │ Driven  │
└─────────┘ └─────────┘ └─────────┘ └─────────┘

[CTA]
[Download Resume]
```

### Image
- Profile photo (circular mask)
- Border: 2px gradient border
- Hover: Subtle scale + glow

### Animations
- **Scroll trigger**: Fade in + slide up
- **Stats**: Count up animation when in view
- **Image**: Parallax effect on scroll

---

## 3. Projects Section

### Layout
- Section header (centered)
- Filter tabs (All, AI/ML, Web, Mobile)
- Grid: 2 columns (desktop), 1 column (mobile)

### Content
```
[Eyebrow]
"PORTFOLIO"

[Headline]
"Featured Projects"

[Filter Tabs]
[All] [AI/ML] [Web] [Mobile]

[Project Grid]
┌─────────────────────┐ ┌─────────────────────┐
│ [Image]             │ │ [Image]             │
│                     │ │                     │
│ Category Tag        │ │ Category Tag        │
│ Project Title       │ │ Project Title       │
│ Brief description   │ │ Brief description   │
│ [Tech] [Tech]       │ │ [Tech] [Tech]       │
│ [View →]            │ │ [View →]            │
└─────────────────────┘ └─────────────────────┘
```

### Project Card Structure
```
┌─────────────────────────────┐
│  Project Image (16:9)       │
│  Overlay on hover           │
├─────────────────────────────┤
│  [AI/ML]                    │
│  Sentiment Analysis API     │
│  NLP-powered sentiment      │
│  analysis for social media  │
│  [Python] [FastAPI] [BERT]  │
└─────────────────────────────┘
```

### Animations
- **Filter**: Smooth layout shift (Framer Motion layout)
- **Cards**: Staggered fade in on scroll
- **Card hover**: 
  - Image scale (1.05)
  - Overlay fade in
  - Card lift (translateY -4px)
  - Border glow

---

## 4. Skills Section

### Layout
- Section header
- Two subsections: Technical Skills & AI/ML Skills
- Grid of skill cards

### Content
```
[Eyebrow]
"EXPERTISE"

[Headline]
"Skills & Technologies"

[Subsection: Technical]
"Software Engineering"

[Skill Cards Grid]
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ ⚡          │ │ 🐍          │ │ 🗄️          │
│ Python      │ │ FastAPI     │ │ PostgreSQL  │
│ Advanced    │ │ Expert      │ │ Proficient  │
└─────────────┘ └─────────────┘ └─────────────┘
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ ⚛️          │ │ 🎨          │ │ 🐳          │
│ React       │ │ TypeScript  │ │ Docker      │
│ Proficient  │ │ Advanced    │ │ Proficient  │
└─────────────┘ └─────────────┘ └─────────────┘

[Subsection: AI/ML]
"Artificial Intelligence"

[Skill Cards Grid]
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ 🧠          │ │ 📊          │ │ 🤖          │
│ TensorFlow  │ │ PyTorch     │ │ LLM/GenAI   │
│ Learning    │ │ Learning    │ │ Exploring   │
└─────────────┘ └─────────────┘ └─────────────┘
```

### Skill Card
- Icon (emoji or SVG)
- Skill name
- Proficiency level (Beginner/Learning/Proficient/Advanced/Expert)
- Progress bar (optional)

### Animations
- **Cards**: Staggered entrance on scroll
- **Hover**: Card lift + icon pulse
- **Progress bars**: Animate width when in view

---

## 5. Contact Section

### Layout
- Two columns: Info (left), Form (right)
- Full width on mobile

### Content
```
[Eyebrow]
"GET IN TOUCH"

[Headline]
"Let's work together"

[Left Column - Info]
"Have a project in mind or want to collaborate?"
"I'd love to hear from you."

[Contact Methods]
📧 hello@calvinandrean.web.id
💼 linkedin.com/in/calvinandrean
🐙 github.com/calvinandrean

[Right Column - Form]
[Name Input    ]
[Email Input   ]
[Subject Input ]
[Message       ]
                
[Send Message →]
```

### Form Fields
- Name (required)
- Email (required, validation)
- Subject (required)
- Message (textarea, required)
- Submit button with loading state

### Animations
- **Entrance**: Fade in + slide up
- **Input focus**: Border color transition + subtle glow
- **Submit**: Loading spinner, then success message
- **Social links**: Hover scale + color change

---

## 6. Footer

### Layout
- Simple, minimal
- Logo/name left, links right
- Copyright bottom

### Content
```
┌─────────────────────────────────────────────────────┐
│  Calvin.              [Home] [About] [Work] [Contact]│
│                                                     │
│  © 2025 Calvin Andrean. Built with Next.js + AI.   │
└─────────────────────────────────────────────────────┘
```

### Animations
- **Links**: Hover underline animation

---

## 7. CMS Admin Dashboard

### Layout
- Sidebar navigation (left)
- Main content area (right)
- Top bar with user info

### Sidebar
```
┌──────────────┐
│  🎨 Portfolio│
│              │
│  📊 Dashboard│
│  📁 Projects │
│  🛠️ Skills   │
│  👤 About    │
│  ⚙️ Settings │
│              │
│  🚪 Logout   │
└──────────────┘
```

### Dashboard Home
```
[Header]
"Welcome back, Calvin"

[Stats Cards]
┌──────────┐ ┌──────────┐ ┌──────────┐
│ 12       │ │ 8        │ │ 24       │
│ Projects │ │ Skills   │ │ Views    │
└──────────┘ └──────────┘ └──────────┘

[Quick Actions]
[+ Add Project] [+ Add Skill] [Edit About]

[Recent Activity]
- Project "X" updated 2 hours ago
- New skill "Y" added yesterday
```

### Projects Management
```
[Header with "Add Project" button]

[Table/List]
┌─────────────┬──────────┬──────────┬──────────┐
│ Project     │ Category │ Status   │ Actions  │
├─────────────┼──────────┼──────────┼──────────┤
│ Project A   │ AI/ML    │ Published│ ✏️ 🗑️   │
│ Project B   │ Web      │ Draft    │ ✏️ 🗑️   │
└─────────────┴──────────┴──────────┴──────────┘
```

### Project Edit Form
```
[Title Input]
[Category Select: AI/ML, Web, Mobile]
[Status: Draft/Published]
[Image Upload with preview]
[Description Textarea]
[Tech Stack Tags (add/remove)]
[External Link URL]
[GitHub URL]

[Save] [Cancel]
```

### Skills Management
Similar to Projects but simpler:
- Skill name
- Icon/Emoji
- Proficiency level (dropdown)
- Category (Technical/AI/ML)

### Design Notes
- Dark theme (consistent with frontend)
- Clean, minimal UI
- Focus on usability
- Responsive (usable on tablet)
