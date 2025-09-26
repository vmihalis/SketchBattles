'use client'

import { Trophy, Medal } from 'lucide-react'

interface ScoreboardProps {
  scores: {
    hostName: string
    hostScore: number
    guestName: string
    guestScore: number
  }
  currentRound: number
}

export default function Scoreboard({ scores, currentRound }: ScoreboardProps) {
  const { hostName, hostScore, guestName, guestScore } = scores

  const getLeader = () => {
    if (hostScore > guestScore) return 'host'
    if (guestScore > hostScore) return 'guest'
    return 'tied'
  }

  const leader = getLeader()

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          Scoreboard
        </h2>
        <span className="text-sm text-gray-500">Round {currentRound}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className={`p-4 rounded-lg ${
          leader === 'host' ? 'bg-blue-50 border-2 border-blue-300' : 'bg-gray-50'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Host</span>
            {leader === 'host' && (
              <Medal className="w-5 h-5 text-blue-600" />
            )}
          </div>
          <p className="text-2xl font-bold text-gray-900">{hostName}</p>
          <p className="text-3xl font-bold text-blue-600 mt-1">{hostScore}</p>
        </div>

        <div className={`p-4 rounded-lg ${
          leader === 'guest' ? 'bg-green-50 border-2 border-green-300' : 'bg-gray-50'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Guest</span>
            {leader === 'guest' && (
              <Medal className="w-5 h-5 text-green-600" />
            )}
          </div>
          <p className="text-2xl font-bold text-gray-900">{guestName}</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{guestScore}</p>
        </div>
      </div>

      {leader === 'tied' && (
        <div className="mt-4 text-center p-2 bg-yellow-50 rounded-lg">
          <p className="text-yellow-700 font-medium">It's a tie!</p>
        </div>
      )}

      <div className="mt-4 pt-4 border-t">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">Total Rounds</span>
          <span className="text-sm font-semibold">{hostScore + guestScore}</span>
        </div>
      </div>
    </div>
  )
}