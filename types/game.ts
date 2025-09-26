export interface GameState {
  id: string
  hostUserId: string
  guestUserId: string | null
  roomCode: string
  status: 'waiting' | 'playing' | 'finished'
  currentRound: number
  prompt: string | null
  timeRemaining: number
  hostScore: number
  guestScore: number
}

export interface DrawingData {
  lines: Line[]
}

export interface Line {
  points: number[]
  color: string
  strokeWidth: number
  tool: 'pen' | 'eraser'
}

export interface GameMessage {
  type: 'game_start' | 'round_start' | 'drawing_update' | 'round_end' | 'game_end' | 'player_joined' | 'player_left' | 'vote_cast'
  payload: any
}