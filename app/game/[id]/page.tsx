'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import { Database } from '@/types/supabase'
import DrawingCanvas from '@/components/DrawingCanvas'
import Timer from '@/components/Timer'
import { Line } from '@/types/game'
import { Loader2, Palette } from 'lucide-react'

type Game = Database['public']['Tables']['games']['Row']
type Round = Database['public']['Tables']['rounds']['Row']
type Drawing = Database['public']['Tables']['drawings']['Row']

const GAME_DURATION = 60 // 60 seconds

export default function GamePage() {
  const [game, setGame] = useState<Game | null>(null)
  const [currentRound, setCurrentRound] = useState<Round | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [isTimerActive, setIsTimerActive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    loadGame()
  }, [userProfile, gameId])

  const loadGame = async () => {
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
      setIsTimerActive(true)
    } catch (error) {
      console.error('Error loading game:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleDrawingChange = (newLines: Line[]) => {
    setLines(newLines)
  }

  const handleTimeUp = async () => {
    setIsTimerActive(false)
    await saveDrawing()
  }

  const saveDrawing = async () => {
    if (!currentRound || isSubmitting) return

    setIsSubmitting(true)
    try {
      const canvas = document.querySelector('canvas') as HTMLCanvasElement
      if (!canvas) {
        throw new Error('Canvas not found')
      }

      const dataUrl = canvas.toDataURL('image/png')
      const blob = await fetch(dataUrl).then(r => r.blob())

      const fileName = `${userProfile?.id}/${currentRound.id}/${Date.now()}.png`

      const { error: uploadError } = await supabase.storage
        .from('drawings')
        .upload(fileName, blob, {
          contentType: 'image/png'
        })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('drawings')
        .getPublicUrl(fileName)

      const { error: dbError } = await supabase
        .from('drawings')
        .insert({
          round_id: currentRound.id,
          user_id: userProfile?.id,
          image_url: publicUrl
        })

      if (dbError) throw dbError

      router.push(`/game/${gameId}/results`)
    } catch (error) {
      console.error('Error saving drawing:', error)
      alert('Failed to save drawing')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitEarly = async () => {
    setIsTimerActive(false)
    await saveDrawing()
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
        <p className="text-xl text-gray-600">No active round found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Palette className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Draw This!</h1>
                <p className="text-lg text-gray-600">Round {currentRound.round_number}</p>
              </div>
            </div>
            <Timer
              duration={GAME_DURATION}
              onTimeUp={handleTimeUp}
              isActive={isTimerActive}
            />
          </div>

          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold text-blue-600">
              {currentRound.prompt}
            </h2>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <DrawingCanvas
            width={800}
            height={500}
            readOnly={!isTimerActive || isSubmitting}
            onDrawingChange={handleDrawingChange}
          />

          {isTimerActive && !isSubmitting && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={handleSubmitEarly}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Done Drawing!
              </button>
            </div>
          )}

          {isSubmitting && (
            <div className="mt-4 flex justify-center items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-gray-600">Saving your drawing...</span>
            </div>
          )}

          {!isTimerActive && !isSubmitting && (
            <div className="mt-4 text-center">
              <p className="text-lg text-gray-600">Time's up! Your drawing has been submitted.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}