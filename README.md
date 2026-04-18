# calvin-portfolio

**Type:** Complete project with all agents
**Status:** Initialized

## Project Structure

```
calvin-portfolio/
├── README.md              # This file
├── .project.json          # Project metadata
├── .agent-comm/           # Agent communication
│   ├── inbox/
│   └── outbox/
├── status/                # Agent status files
├── handoffs/              # Handoff documents
├── frontend/
├── backend/
├── design/
├── tests/
├── infrastructure/
├── finance/
├── docs/
```

## Agents Involved

- **PM**
- **FINANCE**
- **UIUX**
- **FRONTEND**
- **BACKEND**
- **QA**
- **DEVOPS**

## Getting Started

1. Spawn the PM agent to start project planning:
   ```
   sessions_spawn:
     agentId: default
     task: "[PM] Initialize project 'calvin-portfolio'. Type: full. Read .project.json and create initial project plan."
   ```

2. Follow the PM's guidance for next steps.

## Communication

Agents communicate through:
- Direct messages (sessions_send)
- Status files in `status/`
- Handoff documents in `handoffs/`
