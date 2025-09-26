# Sprint 1: Core Game Loop (MVP)

## Goal
Build the core drawing game loop without AI features - a working 1v1 game with manual winner selection.

## Completed Features

### 1. ✅ Project Setup & Configuration
- Next.js with TypeScript and TailwindCSS
- Supabase integration (auth, database, storage, realtime)
- Database schema with proper RLS policies
- Environment configuration

### 2. ✅ Authentication System
- Anonymous authentication with usernames
- User session management
- Auth context provider

### 3. ✅ Lobby System
- Create room with unique 6-character code
- Join room via code
- Real-time player status updates
- Host controls to start game
- Waiting room UI

### 4. ✅ Drawing Canvas
- Konva.js integration for smooth drawing
- Drawing tools:
  - Pen/brush with adjustable sizes (2-15px)
  - Eraser tool
  - 12 color palette
  - Clear canvas button
- Touch support for mobile devices

### 5. ✅ Game Flow
- Static prompts for Sprint 1 (randomized selection)
- 60-second countdown timer
- Auto-submit when timer expires
- Option to submit early
- Real-time game state synchronization

### 6. ✅ Drawing Submission
- Convert canvas to PNG
- Upload to Supabase Storage
- Store drawing metadata in database
- Handle submission states

### 7. ✅ Results Screen
- Display both drawings side-by-side
- Manual voting system (each player votes)
- Winner highlighting
- Scoreboard showing cumulative scores
- Play another round option
- End game option

### 8. ✅ UI/UX
- Clean, modern interface with TailwindCSS
- Loading states throughout
- Error handling
- Responsive design
- Clear user feedback

## Technical Implementation

### Database Tables
- `users`: Player profiles with usernames
- `games`: Game sessions with room codes and status
- `rounds`: Individual rounds with prompts and winners
- `drawings`: Submitted drawings with image URLs

### Real-time Features
- Lobby player join/leave updates
- Game status changes
- Automatic navigation on game start

### State Management
- React Context for authentication
- Local state for game logic
- Supabase real-time subscriptions

## What's NOT in Sprint 1
- ❌ AI prompt generation (using static prompts)
- ❌ AI judging (manual voting instead)
- ❌ Theme selection
- ❌ Public matchmaking
- ❌ Spectator mode
- ❌ Advanced drawing tools

## Testing Checklist
- [ ] Create room and get room code
- [ ] Join room with code
- [ ] Both players see each other in lobby
- [ ] Host can start game
- [ ] Drawing tools work properly
- [ ] Timer counts down correctly
- [ ] Drawings auto-submit at 0:00
- [ ] Both drawings appear in results
- [ ] Voting system works
- [ ] Scoreboard updates correctly
- [ ] Can play multiple rounds
- [ ] Can end game and return home

## Next Steps (Sprint 2)
1. Integrate AI for prompt generation
2. Implement AI-based judging with CLIP or vision models
3. Add theme selection before game start
4. Improve drawing tools (undo/redo, shapes)
5. Add drawing replay feature