'use client'

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import HeartRain from './HeartRain'

interface ValentineQuestionProps {
  onComplete: () => void
}

// Falling tears component
function FallingTears() {
  // Two clusters: left eye area (~30-40%) and right eye area (~55-65%)
  const tears = Array.from({ length: 10 }, (_, i) => {
    const isLeftEye = i < 5
    return {
      id: i,
      left: isLeftEye ? 30 + Math.random() * 10 : 55 + Math.random() * 10,
      delay: Math.random() * 2,
      duration: 1.2 + Math.random() * 0.8,
      size: 10 + Math.random() * 8,
    }
  })

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {tears.map(tear => (
        <motion.span
          key={tear.id}
          initial={{ top: '55%', left: `${tear.left}%`, opacity: 0, scale: 0.5, position: 'absolute' as const }}
          animate={{
            top: ['55%', '110%'],
            opacity: [0, 1, 1, 0],
            scale: [0.5, 1, 1, 0.7],
          }}
          transition={{
            duration: tear.duration,
            delay: tear.delay,
            repeat: Infinity,
            repeatDelay: 1 + Math.random() * 2,
            ease: 'easeIn',
          }}
          className="absolute"
          style={{ fontSize: tear.size }}
        >
          💧
        </motion.span>
      ))}
    </div>
  )
}

export default function ValentineQuestion({ onComplete }: ValentineQuestionProps) {
  const [noClickCount, setNoClickCount] = useState(0)
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 })
  const [yesBtnScale, setYesBtnScale] = useState(1)
  const [showCelebration, setShowCelebration] = useState(false)
  const [showContinue, setShowContinue] = useState(false)
  const [statusText, setStatusText] = useState('')
  const [speechText, setSpeechText] = useState('')
  const [noVisible, setNoVisible] = useState(true)
  const [noButtonTurnedToJa, setNoButtonTurnedToJa] = useState(false) // 3. Klick: Button zeigt "Ja" in Grau
  const containerRef = useRef<HTMLDivElement>(null)

  const getCurrentImage = () => {
    if (showCelebration) return '/images/Starke Freude.png'
    if (noClickCount >= 1) return '/images/Traurig.png'
    return '/images/Verlegenheit.png'
  }

  const triggerCelebration = useCallback(() => {
    setShowCelebration(true)
    setNoVisible(false)
    setNoButtonTurnedToJa(false)
    setTimeout(() => setShowContinue(true), 5500)
  }, [])

  const handleYesClick = useCallback(() => {
    triggerCelebration()
  }, [triggerCelebration])

  const handleNoClick = useCallback(() => {
    const newCount = noClickCount + 1

    if (newCount >= 2) {
      // 2. Klick: Button wechselt zu "Ja, aber in grau" – dann nach kurzer Pause smooth zu Celebration
      setNoClickCount(2)
      setNoButtonTurnedToJa(true)
      setSpeechText('Fabi ganz traurig :((')
      setStatusText('Es wird immer schwieriger, Nein zu sagen...')
      // Kein automatischer Übergang mehr – Benutzer muss klicken
      return
    }

    setNoClickCount(newCount)
    setYesBtnScale(prev => prev + 0.3)

    // Teleport in sichere Zone: nie über Frage oder Bild – nur im unteren Button-Bereich
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const xRange = Math.max(40, rect.width / 2 - 130)
      const x = (Math.random() * 2 - 1) * xRange
      const yMin = 10
      const yMax = 100
      const y = yMin + Math.random() * (yMax - yMin)
      setNoPosition({ x, y })
    }

    if (newCount === 1) {
      setSpeechText('Why tho? :(((')
      setStatusText('Der No-Button scheint wegzulaufen...')
    }
  }, [noClickCount, triggerCelebration])

  return (
    <div
      ref={containerRef}
      className="min-h-[100dvh] flex flex-col items-center justify-center px-6 relative overflow-hidden"
      style={{
        background: noClickCount >= 1
          ? 'linear-gradient(135deg, #e8b4b8 0%, #d4878f 50%, #c97080 100%)'
          : 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 50%, #f48fb1 100%)',
        transition: 'background 1s ease',
      }}
    >
      {/* Celebration overlay – smooth fade in */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="absolute inset-0 z-40"
          >
            <HeartRain count={150} duration={6} />

            {/* Giant YES text */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 10 }}
              className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
            >
              <motion.h1
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-5xl md:text-7xl font-serif font-bold text-white drop-shadow-2xl text-center leading-tight"
              >
                JAAA!!! 💕🎉
              </motion.h1>
            </motion.div>

            {/* Happy characters on both sides */}
            <motion.div
              initial={{ x: -200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              className="absolute left-0 bottom-[10%] z-30"
              style={{ animation: 'fast-wiggle 0.15s ease-in-out infinite' }}
            >
              <Image
                src="/images/Starke Freude.png"
                alt="Happy!"
                width={250}
                height={400}
                className="h-[40vh] w-auto object-contain"
              />
            </motion.div>

            <motion.div
              initial={{ x: 200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
              className="absolute right-0 bottom-[10%] z-30"
              style={{ transform: 'scaleX(-1)' }}
            >
              <div style={{ animation: 'fast-wiggle 0.15s ease-in-out infinite' }}>
                <Image
                  src="/images/Starke Freude.png"
                  alt="Happy!"
                  width={250}
                  height={400}
                  className="h-[40vh] w-auto object-contain"
                />
              </div>
            </motion.div>

            {/* Continue button */}
            <AnimatePresence>
              {showContinue && (
                <motion.button
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onComplete}
                  className="absolute bottom-8 z-50 px-8 py-3 bg-white text-valentine-red rounded-full font-serif text-lg shadow-xl left-1/2 -translate-x-1/2"
                >
                  Weiter →
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content – smooth fade out when celebration starts */}
      <AnimatePresence mode="wait">
      {!showCelebration && (
        <motion.div
          key="main-content"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-col items-center justify-center w-full min-h-[100dvh] absolute inset-0 z-30"
        >
          {/* Character Image with tears */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="mb-2 relative"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={getCurrentImage()}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                <Image
                  src={getCurrentImage()}
                  alt="Character"
                  width={200}
                  height={200}
                  className="object-contain h-[180px] md:h-[220px] w-auto"
                  priority
                />
                {/* Falling tears when sad */}
                {noClickCount >= 1 && <FallingTears />}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Speech bubble */}
          <AnimatePresence>
            {speechText && (
              <motion.div
                key={speechText}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="mb-4"
              >
                <div className="bg-white rounded-2xl px-5 py-3 shadow-lg relative">
                  <p className="font-handwritten text-xl text-gray-800 text-center">{speechText}</p>
                  <div className="absolute -top-[10px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[12px] border-b-white" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Question */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="font-serif text-2xl md:text-4xl text-valentine-red text-center font-bold mb-8 leading-relaxed"
          >
            Will you be my Valentine,<br />my dear?
          </motion.h1>

          {/* Buttons - side by side */}
          <div className="flex flex-col items-center gap-6 relative w-full">
            <div className="flex items-center justify-center gap-5 w-full">
              {/* YES Button */}
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: yesBtnScale }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                whileHover={{ scale: yesBtnScale * 1.05 }}
                whileTap={{ scale: yesBtnScale * 0.95 }}
                onClick={handleYesClick}
                className="px-8 py-4 bg-valentine-red text-white rounded-full font-serif text-lg md:text-2xl font-bold shadow-xl relative overflow-hidden whitespace-nowrap"
                style={{
                  animation: 'pulse-glow 2s ease-in-out infinite',
                }}
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-[shimmer_3s_ease-in-out_infinite]" />
                <span className="relative z-10">Ja, ich will mein Tiger ♥</span>
              </motion.button>

              {/* NO button (inline, same row) */}
              {noVisible && noClickCount === 0 && (
                <div className="flex flex-col items-center gap-1">
                  {/* Arrows and warnings above */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="text-valentine-red text-xl"
                  >
                    👇
                  </motion.div>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-handwritten text-xs text-valentine-red/80"
                  >
                    Nicht klicken!
                  </motion.p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleNoClick}
                    className="px-8 py-4 bg-gray-300/80 text-gray-700 rounded-full font-body text-lg font-semibold shadow-md hover:bg-gray-400/80 transition-colors whitespace-nowrap"
                  >
                    Nein du Creep
                  </motion.button>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="font-handwritten text-xs text-valentine-red/60 text-center"
                  >
                    Dieser Button ist verflucht
                  </motion.p>
                </div>
              )}
            </div>

            {/* Teleporting Button (nach 1. Klick) – nach 2. Klick wird er "Ja, aber in grau" */}
            {noVisible && noClickCount > 0 && (
              <motion.div
                animate={{
                  x: noPosition.x,
                  y: noPosition.y,
                }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                className="absolute"
              >
                {noButtonTurnedToJa ? (
                  <motion.button
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    onClick={handleYesClick} // Jetzt anklickbar
                    className="px-8 py-4 bg-gray-400/90 text-gray-500 rounded-full font-body text-base md:text-lg font-semibold shadow-md whitespace-nowrap cursor-pointer"
                  >
                    Ja, aber in grau
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleNoClick}
                    className="px-8 py-4 bg-gray-300/80 text-gray-700 rounded-full font-body text-lg font-semibold shadow-md hover:bg-gray-400/80 transition-colors whitespace-nowrap"
                  >
                    Nein du Creep
                  </motion.button>
                )}
              </motion.div>
            )}

            {/* Status text */}
            <AnimatePresence>
              {statusText && (
                <motion.p
                  key={statusText}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-handwritten text-lg text-valentine-red/70 text-center mt-2"
                >
                  {statusText}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}
