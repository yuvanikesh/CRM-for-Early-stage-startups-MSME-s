# MTF Learning Vault

## Overview
MTF Learning Vault is a premium learning ecosystem built for students to access curated, personalized educational opportunities. It gamifies the discovery process by encouraging engagement (puzzles, tasks) in exchange for access to valuable learning resources and referral codes.

> **Disclaimer:** This is an ambassador-led engagement initiative and not an official MTF-owned platform.

## Architecture & Tech Stack

### Frontend (Next.js 14, Tailwind CSS, Framer Motion)
- **Framework:** Next.js with App Router.
- **Styling:** Tailwind CSS with custom MTF brand colors (`mtf-primary`, `mtf-secondary`, `mtf-accent`) and glassmorphism.
- **Components:** Reusable, modular components (`Button`, `Card`, `Badge`).
- **Pages:** Landing Page, Onboarding Flow, Student Dashboard (with Unlock Modal), Admin Dashboard.

### Backend (Node.js, Express, TypeScript)
- **API Server:** Express.js providing REST endpoints for User Onboarding, Course Recommendations, and Gamified Unlocks.
- **Database:** PostgreSQL (with explicit schema definitions in `database/schema.sql` including Row Level Security).
- **Automation:** Node Telegram Bot API listener that extracts course metadata via Regex and classifies them automatically into the database.
- **Security:** Helmet, CORS, JWT-based Mock Authentication (designed for Firebase Google OAuth).

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL database

### Local Development

1. **Database Setup**
   - Connect to your Postgres instance.
   - Run the SQL script located at `database/schema.sql` to initialize the tables.

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Create a .env file with DATABASE_URL, PORT, JWT_SECRET, TELEGRAM_BOT_TOKEN
   npx tsc
   node dist/server.js
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   # Create a .env.local file if needed
   npm run dev
   ```

## Deployment Guide

- **Frontend (Vercel):** Connect the GitHub repository to Vercel, specify the `frontend` root directory, and set environment variables.
- **Backend (Railway):** Connect the GitHub repository to Railway, specify the `backend` root directory, define the start command (`node dist/server.js`), and provide the environment variables.
- **Database (Supabase/Railway Postgres):** Run the `database/schema.sql` script to create the necessary tables and enable RLS.

## Future Enhancements
- AI-based course classification and recommendation.
- Full integration with Supabase Auth and Storage.
- Advanced Telegram parsing using LLMs instead of Regex.
