'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import { Database } from '@/types/supabase'
import { Loader2, Trophy, RotateCw, Home } from 'lucide-react'
import Image from 'next/image'
import Scoreboard from '@/components/Scoreboard'

type Game = Database['public']['Tables']['games']['Row']
type Round = Database['public']['Tables']['rounds']['Row']
type Drawing = Database['public']['Tables']['drawings']['Row']
type User = Database['public']['Tables']['users']['Row']

interface DrawingWithUser extends Drawing {
  user: User
}

export default function ResultsPage() {
  const [game, setGame] = useState<Game | null>(null)
  const [currentRound, setCurrentRound] = useState<Round | null>(null)
  const [drawings, setDrawings] = useState<DrawingWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [votedFor, setVotedFor] = useState<string | null>(null)
  const [scores, setScores] = useState<{ [userId: string]: number }>({})
  const [isHost, setIsHost] = useState(false)
  const [hostUser, setHostUser] = useState<User | null>(null)
  const [guestUser, setGuestUser] = useState<User | null>(null)

  const params = useParams()
  const router = useRouter()
  const { userProfile } = useAuth()
  const supabase = createClient()

  const gameId = params.id as string

  useEffect(() => {
    if (!userProfile) {
      router.push('/')
      return
    }

    loadGameAndDrawings()
  }, [userProfile, gameId])

  const loadGameAndDrawings = async () => {
    try {
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .select('*')
        .eq('id', gameId)
        .single()

      if (gameError || !gameData) {
        console.error('Game not found:', gameError)
        router.push('/')
        return
      }

      setGame(gameData)
      setIsHost(gameData.host_user_id === userProfile?.id)

      // Load user data
      if (gameData.host_user_id) {
        const { data: host } = await supabase
          .from('users')
          .select('*')
          .eq('id', gameData.host_user_id)
          .single()
        setHostUser(host)
      }

      if (gameData.guest_user_id) {
        const { data: guest } = await supabase
          .from('users')
          .select('*')
          .eq('id', gameData.guest_user_id)
          .single()
        setGuestUser(guest)
      }

      const { data: roundData, error: roundError } = await supabase
        .from('rounds')
        .select('*')
        .eq('game_id', gameId)
        .order('round_number', { ascending: false })
        .limit(1)
        .single()

      if (roundError) {
        console.error('Round not found:', roundError)
        return
      }

      setCurrentRound(roundData)

      const { data: drawingsData, error: drawingsError } = await supabase
        .from('drawings')
        .select(`
          *,
          user:users(*)
        `)
        .eq('round_id', roundData.id)

      if (drawingsError) {
        console.error('Error loading drawings:', drawingsError)
        return
      }

      setDrawings(drawingsData as DrawingWithUser[])

      const { data: allRounds, error: allRoundsError } = await supabase
        .from('rounds')
        .select('winner_user_id')
        .eq('game_id', gameId)
        .not('winner_user_id', 'is', null)

      if (!allRoundsError && allRounds) {
        const scoreCount: { [userId: string]: number } = {}
        allRounds.forEach((round) => {
          if (round.winner_user_id) {
            scoreCount[round.winner_user_id] = (scoreCount[round.winner_user_id] || 0) + 1
          }
        })
        setScores(scoreCount)
      }
    } catch (error) {
      console.error('Error loading game data:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (userId: string) => {
    if (votedFor || !currentRound) return

    setVotedFor(userId)

    try {
      await supabase
        .from('rounds')
        .update({ winner_user_id: userId })
        .eq('id', currentRound.id)

      setScores(prev => ({
        ...prev,
        [userId]: (prev[userId] || 0) + 1
      }))
    } catch (error) {
      console.error('Error voting:', error)
      setVotedFor(null)
    }
  }

  const handlePlayAgain = async () => {
    if (!game || !currentRound) return

    try {
      const prompts = [
        'Draw a dog',
        'Draw a mountain',
        'Draw a bicycle',
        'Draw a star',
        'Draw a fish',
        'Draw a cloud',
        'Draw a dragon',
        'Draw a cake'
      ]
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)]

      const { error: roundError } = await supabase
        .from('rounds')
        .insert({
          game_id: game.id,
          round_number: currentRound.round_number + 1,
          prompt: randomPrompt
        })

      if (roundError) throw roundError

      router.push(`/game/${gameId}`)
    } catch (error) {
      console.error('Error starting new round:', error)
      alert('Failed to start new round')
    }
  }

  const handleEndGame = async () => {
    if (!game) return

    try {
      await supabase
        .from('games')
        .update({ status: 'finished' })
        .eq('id', game.id)

      router.push('/')
    } catch (error) {
      console.error('Error ending game:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!currentRound) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">No round data found</p>
      </div>
    )
  }

  const hostScore = scores[game?.host_user_id || ''] || 0
  const guestScore = scores[game?.guest_user_id || ''] || 0

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Round {currentRound.round_number} Results</h1>
            <p className="text-lg text-gray-600">Prompt: {currentRound.prompt}</p>
          </div>
        </div>

        <Scoreboard
          scores={{
            hostName: hostUser?.username || 'Host',
            hostScore,
            guestName: guestUser?.username || 'Guest',
            guestScore
          }}
          currentRound={currentRound.round_number}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {drawings.map((drawing) => (
            <div key={drawing.id} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">{drawing.user.username || 'Unknown'}</h3>
                {currentRound.winner_user_id === drawing.user_id && (
                  <Trophy className="w-6 h-6 text-yellow-500" />
                )}
              </div>

              {drawing.image_url ? (
                <div className="relative aspect-[3/2] bg-gray-100 rounded-lg overflow-hidden mb-3">
                  <Image
                    src={drawing.image_url}
                    alt={`Drawing by ${drawing.user.username}`}
                    fill
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="aspect-[3/2] bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                  <p className="text-gray-500">No drawing submitted</p>
                </div>
              )}

              {!currentRound.winner_user_id && drawing.user_id !== userProfile?.id && (
                <button
                  onClick={() => handleVote(drawing.user_id)}
                  disabled={!!votedFor}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {votedFor === drawing.user_id ? 'Voted!' : 'Vote for this'}
                </button>
              )}

              {currentRound.winner_user_id === drawing.user_id && (
                <div className="w-full px-4 py-2 bg-green-100 text-green-700 rounded-lg text-center font-semibold">
                  Winner!
                </div>
              )}
            </div>
          ))}
        </div>

        {drawings.length === 2 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handlePlayAgain}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RotateCw className="w-5 h-5" />
                Play Another Round
              </button>
              <button
                onClick={handleEndGame}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Home className="w-5 h-5" />
                End Game
              </button>
            </div>
          </div>
        )}

        {drawings.length < 2 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-700">Waiting for both players to submit their drawings...</p>
          </div>
        )}
      </div>
    </div>
  )
}