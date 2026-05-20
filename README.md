# test_repo

full-stack starter with Next.js frontend + Node.js backend API.

## 🚀 Project Status

✅ **Frontend**: Converted to Next.js 16 + TypeScript 

## 📁 Project Structure

```text
frontend/                      # Next.js 16 + TypeScript Frontend ✅
  ├── app/                     # Next.js App Router
  │   ├── components/         # React components
  │   ├── layout.tsx          # Root layout
  │   ├── page.tsx            # Home page
  │   └── globals.css         # Global styles
  ├── lib/                     # Core libraries
  │   ├── api.ts              # Centralized API service
  │   └── hooks/              # Custom hooks
  ├── utils/                   # Utility functions
  ├── types/                   # TypeScript types
  ├── old-html-version/       # Backup of original HTML/CSS/JS
  ├── README.md               # Getting started guide
  ├── SECURITY.md             # Security implementation
  ├── DEVELOPMENT.md          # Developer guide
  └── package.json

backend/                       # Node.js Backend API
  ├── server.js
  └── modules/
      ├── health/
      │   ├── handler.js
      │   └── module-help.md
      └── status/
          ├── handler.js
          └── module-help.md

```

## 🎯 Quick Start

### Frontend (Next.js)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

### Backend (Node.js)

```bash
cd backend

# Start server
node server.js

# Check endpoints:
# http://localhost:3001/api/health
# http://localhost:3001/api/status
```

## 🛠 Tech Stack

### Frontend
- **Next.js 16** - React framework
- **React 19** - UI library
- **TypeScript 6** - Type safety
- **ESLint** - Code quality

### Backend
- **Node.js** - Runtime
- **Plain HTTP** - No framework (ready for conversion)


## ✅ Validation

Before raising a PR:

```bash
# Frontend checks
cd frontend
npm run build          # Build test
npm run type-check     # TypeScript check
npm run lint           # ESLint check
npm audit              # Security audit

# Backend checks
cd backend
node server.js         # Manual test
```
