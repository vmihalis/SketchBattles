'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import { Database } from '@/types/supabase'
import { Copy, CheckCircle, Loader2, Users, Play } from 'lucide-react'
import { RealtimeChannel } from '@supabase/supabase-js'

type Game = Database['public']['Tables']['games']['Row']
type User = Database['public']['Tables']['users']['Row']

export default function LobbyPage() {
  const [game, setGame] = useState<Game | null>(null)
  const [hostUser, setHostUser] = useState<User | null>(null)
  const [guestUser, setGuestUser] = useState<User | null>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [channel, setChannel] = useState<RealtimeChannel | null>(null)

  const params = useParams()
  const router = useRouter()
  const { userProfile } = useAuth()
  const supabase = createClient()

  const roomCode = params.code as string

  useEffect(() => {
    if (!userProfile) {
      router.push('/')
      return
    }

    loadGame()
    const gameChannel = subscribeToGame()
    setChannel(gameChannel)

    return () => {
      if (gameChannel) {
        supabase.removeChannel(gameChannel)
      }
    }
  }, [userProfile, roomCode])

  const loadGame = async () => {
    try {
      const { data: gameData, error } = await supabase
        .from('games')
        .select('*')
        .eq('room_code', roomCode)
        .single()

      if (error || !gameData) {
        console.error('Game not found:', error)
        router.push('/')
        return
      }

      setGame(gameData)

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
    } catch (error) {
      console.error('Error loading game:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const subscribeToGame = () => {
    return supabase
      .channel(`game:${roomCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'games',
          filter: `room_code=eq.${roomCode}`
        },
        async (payload) => {
          if (payload.new) {
            const newGame = payload.new as Game
            setGame(newGame)

            if (newGame.guest_user_id && !guestUser) {
              const { data: guest } = await supabase
                .from('users')
                .select('*')
                .eq('id', newGame.guest_user_id)
                .single()
              setGuestUser(guest)
            }

            if (newGame.status === 'playing') {
              router.push(`/game/${newGame.id}`)
            }
          }
        }
      )
      .subscribe()
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleStartGame = async () => {
    if (!game || !game.guest_user_id) return

    try {
      const { error: gameError } = await supabase
        .from('games')
        .update({ status: 'playing' })
        .eq('id', game.id)

      if (gameError) throw gameError

      const prompts = [
        'Draw a cat',
        'Draw a house',
        'Draw a tree',
        'Draw a car',
        'Draw a sun',
        'Draw a flower',
        'Draw a robot',
        'Draw a pizza'
      ]
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)]

      const { error: roundError } = await supabase
        .from('rounds')
        .insert({
          game_id: game.id,
          round_number: 1,
          prompt: randomPrompt
        })

      if (roundError) throw roundError

      router.push(`/game/${game.id}`)
    } catch (error) {
      console.error('Error starting game:', error)
      alert('Failed to start game')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  const isHost = userProfile?.id === game?.host_user_id
  const canStart = isHost && game?.guest_user_id

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Game Lobby</h1>
          <p className="text-gray-600">Waiting for players to join...</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-2">Room Code</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-3xl font-mono font-bold text-blue-600">
                {roomCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {copied ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Users className="w-5 h-5 text-gray-500" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Host</p>
                <p className="font-semibold">
                  {hostUser?.username || 'Unknown'}
                </p>
              </div>
              {hostUser && (
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              )}
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Users className="w-5 h-5 text-gray-500" />
              <div className="flex-1">
                <p className="text-sm text-gray-500">Guest</p>
                <p className="font-semibold">
                  {guestUser ? guestUser.username : 'Waiting...'}
                </p>
              </div>
              {guestUser && (
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              )}
            </div>
          </div>

          {isHost && (
            <button
              onClick={handleStartGame}
              disabled={!canStart}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Play className="w-5 h-5" />
              {canStart ? 'Start Game' : 'Waiting for player...'}
            </button>
          )}

          {!isHost && guestUser && (
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-700">
                Waiting for host to start the game...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}