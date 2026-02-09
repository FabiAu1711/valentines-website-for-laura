'use client'

import { useEffect, useState } from 'react'

interface Heart {
  id: number
  left: number
  size: number
  color: string
  duration: number
  delay: number
  wobble: number
}

const COLORS = ['#C41E3A', '#FF69B4', '#FFB6C1', '#FF007F', '#E91E63', '#FF1744']

export default function HeartRain({ count = 120, duration = 6 }: { count?: number; duration?: number }) {
  const [hearts, setHearts] = useState<Heart[]>([])

  useEffect(() => {
    const newHearts: Heart[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 24 + 12,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
      wobble: (Math.random() - 0.5) * 40,
    }))
    setHearts(newHearts)
  }, [count])

  return (
    <div className="heart-rain-container">
      {hearts.map((heart) => (
        <span
          key={heart.id}
          className="falling-heart"
          style={{
            left: `${heart.left}%`,
            fontSize: `${heart.size}px`,
            color: heart.color,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            filter: `drop-shadow(0 0 3px ${heart.color}40)`,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  )
}
