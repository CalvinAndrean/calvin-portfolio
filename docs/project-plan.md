# Project Plan: Calvin Portfolio Website

## Executive Summary

**Project**: Calvin Portfolio Website  
**Client**: Calvin Andrean (Software Engineer → AI Engineer)  
**Timeline**: 2-3 weeks  
**Goal**: Fully animated personal portfolio with CMS backend

## Phase Timeline

### Phase 1: Planning (Day 1-2) ✅
- [x] Project initialization
- [x] Requirements gathering
- [x] Tech stack finalization
- [x] Project plan creation

**Deliverables**: Project brief, tech spec

### Phase 2: Design (Day 3-5) 🔄
- [ ] Design system (colors, typography, spacing)
- [ ] Page designs (Hero, About, Projects, Skills, Contact)
- [ ] Animation specs (Framer Motion, Three.js)
- [ ] CMS admin dashboard design
- [ ] Responsive breakpoints

**Deliverables**: 
- `design/design-system.md`
- `design/page-designs.md`
- `design/animation-specs.md`

**Agent**: UI/UX (currently running)

### Phase 3: Development - Backend (Day 6-10)
- [ ] Database schema design
- [ ] Express API setup
- [ ] Prisma ORM integration
- [ ] Authentication (admin login)
- [ ] CRUD API for: Projects, Skills, About
- [ ] Image upload endpoint
- [ ] Categories/tags system
- [ ] CMS dashboard API

**Deliverables**:
- `backend/` - Express app
- `database/` - Migrations & schema
- API documentation

**Agent**: Backend Engineer
**Dependencies**: Design specs (for CMS requirements)

### Phase 4: Development - Frontend (Day 8-14)
- [ ] Next.js project setup
- [ ] Tailwind configuration
- [ ] Framer Motion setup
- [ ] Three.js integration (optimized)
- [ ] Hero section with animated background
- [ ] About/Bio section
- [ ] Projects portfolio grid
- [ ] Skills/Tech stack section
- [ ] Contact section
- [ ] Page transitions
- [ ] Responsive design
- [ ] CMS admin dashboard UI
- [ ] API integration

**Deliverables**:
- `frontend/` - Next.js app
- Admin dashboard

**Agent**: Frontend Engineer
**Dependencies**: Design specs, Backend API

### Phase 5: Testing (Day 15-17)
- [ ] Unit tests (backend)
- [ ] API integration tests
- [ ] E2E tests (frontend flows)
- [ ] Animation performance tests
- [ ] Mobile responsiveness tests
- [ ] CMS functionality tests
- [ ] Security tests

**Deliverables**:
- Test reports
- Bug fixes

**Agent**: QA Engineer
**Dependencies**: Frontend & Backend complete

### Phase 6: Deployment (Day 18-19)
- [ ] Docker setup (frontend + backend + DB)
- [ ] Nginx reverse proxy config
- [ ] SSL certificate setup
- [ ] Domain configuration (calvinandrean.web.id)
- [ ] Environment variables
- [ ] Database migration
- [ ] Smoke tests

**Deliverables**:
- `infrastructure/` - Docker, nginx configs
- Live website

**Agent**: DevOps Engineer
**Dependencies**: QA passed

### Phase 7: Handover (Day 20)
- [ ] Documentation
- [ ] CMS usage guide
- [ ] Code walkthrough
- [ ] Admin credentials

## Agent Assignment & Dependencies

```
Week 1:
├─ Day 1-2: PM (planning) ✅
├─ Day 3-5: UI/UX (design) 🔄
│           └─→ Backend can start Day 6
│
Week 2:
├─ Day 6-10: Backend (API + CMS)
│            └─→ Frontend can start Day 8 (parallel)
├─ Day 8-14: Frontend (UI + animations)
│
Week 3:
├─ Day 15-17: QA (testing)
│             └─→ DevOps can prep Day 17
├─ Day 18-19: DevOps (deployment)
└─ Day 20: PM (handover)
```

## Communication Plan

### Handoffs
1. **UI/UX → Backend**: Design specs for CMS requirements
2. **UI/UX → Frontend**: Complete design system + page designs
3. **Backend → Frontend**: API documentation + endpoints
4. **Frontend → QA**: Testable build + feature list
5. **QA → DevOps**: Deployment approval
6. **DevOps → PM**: Live site + credentials

### Sync Points
- Daily async updates via status files
- Phase completion notifications
- Blocker escalation to PM

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Animation performance issues | Medium | High | Optimize Three.js, use lazy loading |
| API delays blocking frontend | Medium | Medium | Parallel development, mock APIs |
| Scope creep | High | Medium | Strict change control, MVP first |
| Deployment issues | Low | High | Test in staging, rollback plan |

## Success Criteria

- [ ] All sections implemented (Hero, About, Projects, Skills, Contact)
- [ ] Smooth animations (60fps)
- [ ] CMS fully functional
- [ ] Mobile responsive
- [ ] Deployed to calvinandrean.web.id
- [ ] Calvin can add/edit projects via CMS

## Next Actions

1. ⏳ Wait for UI/UX design completion
2. ➡️ Spawn Backend Agent (can start after CMS specs ready)
3. ➡️ Spawn Frontend Agent (after design complete)
