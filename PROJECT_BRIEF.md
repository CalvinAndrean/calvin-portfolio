# Project Brief: Calvin Portfolio Website

## Client
**Name**: Calvin Andrean  
**Role**: Software Engineer → AI Engineer  
**LinkedIn**: https://www.linkedin.com/in/calvinandrean

## Vision
Personal portfolio website yang fully animated, simple, modern, minimalis dengan vibe kaya:
- https://robbowen.digital/ (creative developer, playful)
- https://itssharl.ee/fr (artistic, smooth animations)

## Requirements

### Content (English)
- Hero dengan intro + animated background
- About/Bio section
- Projects portfolio (AI-focused, dummy data dulu)
- Skills/Tech stack
- Contact section

### Animations
- Smooth scroll animations (Framer Motion)
- 3D/WebGL elements (Three.js) - tapi optimized biar gak lag
- Micro-interactions (hover, click effects)
- Page transitions

### Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | Next.js 14 + Tailwind CSS + Framer Motion + Three.js |
| Backend | Express.js + Prisma |
| Database | PostgreSQL |
| CMS | Custom admin dashboard |
| Hosting | Docker di VM ini + reverse proxy ke calvinandrean.web.id |

### CMS Features
- Full admin dashboard (bukan simple)
- Image upload untuk portfolio
- Categories/tags untuk projects
- CRUD untuk: Projects, Skills, About content
- Rich text: TIDAK perlu (plain text cukup)

### Design Direction
- Language: English
- Style: Simple, modern, minimalis
- Colors: Good color palette (biar UI/UX tentuin)
- Typography: Clean, readable
- Layout: Spacious, good whitespace

## Project Structure
```
calvin-portfolio/
├── frontend/          # Next.js app
├── backend/           # Express API + CMS
├── database/          # Migrations, schema
└── infrastructure/    # Docker, nginx, etc
```

## Deliverables
1. UI/UX Design (Figma)
2. Frontend Implementation (Next.js)
3. Backend API + CMS (Express)
4. Database Schema (PostgreSQL)
5. Docker Setup + Deployment

## Timeline
Target: 2-3 weeks

## Notes
- Portfolio projects pakai dummy data dulu, nanti Calvin isi sendiri via CMS
- Focus on animation quality dan smooth UX
- Performance matters - jangan sampai lag
