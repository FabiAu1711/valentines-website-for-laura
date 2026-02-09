'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'

const DATE_LINES = [
  { text: '🕯️ Ein romantischer Abend erwartet dich 🕯️', style: 'title' },
  { text: '', style: 'spacer' },
  { text: 'Candlelight Dinner', style: 'subtitle' },
  { text: 'Samstag, 14. Februar um 18:00 Uhr', style: 'detail' },
  { text: '', style: 'spacer' },
  { text: '📍 Lindenstraße 75, Berlin', style: 'detail' },
  { text: '', style: 'spacer' },
  { text: 'Mit Liebe zubereitet von Chef Authenac', style: 'italic' },
  { text: '', style: 'spacer' },
  { text: '✨ Und eine besondere Überraschung', style: 'special' },
  { text: 'wartet am Abend auf dich, mein Engel... ✨', style: 'special' },
]

function FloatingHeart({ delay, left, size }: { delay: number; left: number; size: number }) {
  return (
    <motion.div
      initial={{ y: 0, opacity: 0 }}
      animate={{
        y: [-20, -40, -20],
        opacity: [0, 0.6, 0],
      }}
      transition={{
        duration: 5,
        repeat: Infinity,
        delay,
        ease: 'easeInOut',
      }}
      className="absolute pointer-events-none"
      style={{ left: `${left}%`, bottom: '10%', fontSize: size }}
    >
      <span className="text-valentine-red/40">♥</span>
    </motion.div>
  )
}

export default function DateReveal() {
  const [visibleLines, setVisibleLines] = useState(0)

  useEffect(() => {
    if (visibleLines < DATE_LINES.length) {
      const delay = DATE_LINES[visibleLines].style === 'spacer' ? 300 : 800
      const timer = setTimeout(() => {
        setVisibleLines(prev => prev + 1)
      }, delay)
      return () => clearTimeout(timer)
    }
  }, [visibleLines])

  const getLineClasses = (style: string) => {
    switch (style) {
      case 'title':
        return 'font-serif text-2xl md:text-3xl text-valentine-red font-bold'
      case 'subtitle':
        return 'font-serif text-xl md:text-2xl text-valentine-red font-semibold'
      case 'detail':
        return 'font-body text-lg md:text-xl text-gray-700'
      case 'italic':
        return 'font-handwritten text-lg md:text-xl text-gray-600 italic'
      case 'special':
        return 'font-serif text-lg md:text-xl text-valentine-red/90 italic'
      case 'spacer':
        return 'h-3'
      default:
        return 'font-body text-base text-gray-700'
    }
  }

  return (
    <div
      className="min-h-[100dvh] flex flex-col items-center justify-start px-4 py-8 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #f8bbd0 0%, #e8919c 30%, #d4737d 70%, #c9606d 100%)',
      }}
    >
      {/* Floating hearts background */}
      {Array.from({ length: 12 }, (_, i) => (
        <FloatingHeart
          key={i}
          delay={i * 0.8}
          left={5 + (i * 8) % 90}
          size={14 + (i % 3) * 8}
        />
      ))}

      {/* Date Image */}
      <motion.div
        initial={{ opacity: 0, y: -30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="mb-8 mt-4"
      >
        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
          <Image
            src="/images/date.jpeg"
            alt="Date location"
            width={350}
            height={250}
            className="object-cover w-[85vw] max-w-[400px] h-auto rounded-2xl"
            priority
          />
          {/* Sparkle glow */}
          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              boxShadow: 'inset 0 0 30px rgba(255, 255, 255, 0.2)',
            }}
          />
        </div>
      </motion.div>

      {/* Invitation Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="bg-white/90 backdrop-blur-sm rounded-3xl px-8 py-8 shadow-2xl max-w-[400px] w-[90vw] relative"
      >
        {/* Decorative border */}
        <div className="absolute inset-1 border-2 border-valentine-red/20 rounded-2xl pointer-events-none" />

        {/* Sparkle effect */}
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-1 -right-1 text-2xl"
        >
          ✨
        </motion.div>
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute -bottom-1 -left-1 text-2xl"
        >
          ✨
        </motion.div>

        {/* Date details - typewriter effect */}
        <div className="text-center space-y-1">
          {DATE_LINES.map((line, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={index < visibleLines ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5 }}
              className={getLineClasses(line.style)}
            >
              {line.text}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Bottom text */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: visibleLines >= DATE_LINES.length ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="font-serif text-xl md:text-2xl text-white mt-8 text-center drop-shadow-lg"
      >
        Bis dann, meine Liebe 💕
      </motion.p>
    </div>
  )
}
