'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import { nanoid } from 'nanoid'
import { Palette, Users, Loader2 } from 'lucide-react'

export default function HomePage() {
  const [username, setUsername] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu')
  const { userProfile, signInAnonymously, loading } = useAuth()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    if (userProfile) {
      setUsername(userProfile.username || '')
    }
  }, [userProfile])

  const handleCreateRoom = async () => {
    if (!username.trim()) return

    setIsCreating(true)
    try {
      if (!userProfile) {
        await signInAnonymously(username)
      }

      const roomCode = nanoid(6).toUpperCase()

      const { data: game, error } = await supabase
        .from('games')
        .insert({
          room_code: roomCode,
          host_user_id: userProfile?.id || (await supabase.auth.getUser()).data.user?.id,
          status: 'waiting'
        })
        .select()
        .single()

      if (error) throw error

      router.push(`/lobby/${roomCode}`)
    } catch (error) {
      console.error('Error creating room:', error)
      alert('Failed to create room. Please try again.')
    } finally {
      setIsCreating(false)
    }
  }

  const handleJoinRoom = async () => {
    if (!username.trim() || !roomCode.trim()) return

    setIsJoining(true)
    try {
      if (!userProfile) {
        await signInAnonymously(username)
      }

      const { data: game, error: findError } = await supabase
        .from('games')
        .select('*')
        .eq('room_code', roomCode.toUpperCase())
        .eq('status', 'waiting')
        .single()

      if (findError || !game) {
        throw new Error('Room not found or already in progress')
      }

      const userId = userProfile?.id || (await supabase.auth.getUser()).data.user?.id

      const { error: updateError } = await supabase
        .from('games')
        .update({ guest_user_id: userId })
        .eq('id', game.id)

      if (updateError) throw updateError

      router.push(`/lobby/${roomCode.toUpperCase()}`)
    } catch (error) {
      console.error('Error joining room:', error)
      alert(error instanceof Error ? error.message : 'Failed to join room')
    } finally {
      setIsJoining(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Palette className="w-16 h-16 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Sketch Battles</h1>
          <p className="text-gray-600">Draw, compete, and let AI judge!</p>
        </div>

        {mode === 'menu' && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={20}
            />

            <button
              onClick={() => setMode('create')}
              disabled={!username.trim()}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Users className="w-5 h-5" />
              Create Room
            </button>

            <button
              onClick={() => setMode('join')}
              disabled={!username.trim()}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Users className="w-5 h-5" />
              Join Room
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div className="space-y-4">
            <p className="text-center text-gray-600">
              Creating a room as <span className="font-semibold">{username}</span>
            </p>

            <button
              onClick={handleCreateRoom}
              disabled={isCreating}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Users className="w-5 h-5" />
                  Create Room
                </>
              )}
            </button>

            <button
              onClick={() => setMode('menu')}
              className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
          </div>
        )}

        {mode === 'join' && (
          <div className="space-y-4">
            <p className="text-center text-gray-600">
              Joining as <span className="font-semibold">{username}</span>
            </p>

            <input
              type="text"
              placeholder="Enter room code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-center text-2xl font-mono uppercase"
              maxLength={6}
            />

            <button
              onClick={handleJoinRoom}
              disabled={!roomCode.trim() || isJoining}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isJoining ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <Users className="w-5 h-5" />
                  Join Room
                </>
              )}
            </button>

            <button
              onClick={() => setMode('menu')}
              className="w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  )
}