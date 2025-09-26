# Sketch Battles - Setup Instructions

## Quick Start

1. **Set up Supabase Project**
   - Go to [https://supabase.com](https://supabase.com) and create a new project
   - Once created, get your project URL and anon key from Project Settings > API

2. **Configure Environment Variables**
   - Copy your Supabase credentials to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

3. **Create Database Tables**
   - In your Supabase project, go to SQL Editor
   - Run the SQL from `supabase/schema.sql` to create all tables and policies

4. **Enable Anonymous Authentication**
   - Go to Authentication > Settings in Supabase
   - Enable Anonymous Sign-ins

5. **Run the Application**
   ```bash
   npm run dev
   ```
   - Open [http://localhost:3000](http://localhost:3000)

## How to Play

1. **Create a Game**
   - Enter your username
   - Click "Create Room"
   - Share the room code with your friend

2. **Join a Game**
   - Enter your username
   - Click "Join Room"
   - Enter the room code from the host

3. **Play**
   - Host starts the game when both players are ready
   - Both players draw the same prompt
   - 60-second timer for drawing
   - After time's up, vote for the best drawing
   - Play multiple rounds and track scores!

## Features Implemented (Sprint 1)

✅ Anonymous authentication with usernames
✅ Create/join lobby system with room codes
✅ Real-time lobby updates
✅ Drawing canvas with basic tools (pen, eraser, colors, sizes)
✅ 60-second timer with auto-submit
✅ Drawing submission to Supabase Storage
✅ Side-by-side results display
✅ Manual voting system
✅ Persistent scoreboard
✅ Play multiple rounds

## Tech Stack

- **Frontend**: Next.js, React, TypeScript, TailwindCSS
- **Canvas**: Konva.js
- **Backend**: Supabase (Auth, Database, Storage, Realtime)
- **Icons**: Lucide React

## Sprint 2 (Future)

- AI prompt generation
- AI-based judging
- Theme selection
- Public matchmaking
- Drawing replay