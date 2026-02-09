'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

interface DateCardsProps {
  onComplete: () => void
}

interface CardState {
  id: number
  status: 'waiting' | 'broken' | 'glued' | 'smashing' | 'opened' | 'dormant'
  tapCount: number
  smashCount: number
  orderClicked: number // 0 = not clicked yet, 1 = 1st card clicked, 2 = 2nd, 3 = 3rd
}

const HEART_COLORS = ['#C41E3A', '#FF69B4', '#FFB6C1', '#FF007F', '#E91E63']

function HeartBurst({ x, y }: { x: number; y: number }) {
  const hearts = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2
    const distance = 40 + Math.random() * 60
    return {
      id: i,
      tx: Math.cos(angle) * distance,
      ty: Math.sin(angle) * distance,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
      size: 12 + Math.random() * 16,
    }
  })

  return (
    <div className="absolute pointer-events-none z-50" style={{ left: x, top: y }}>
      {hearts.map(h => (
        <motion.span
          key={h.id}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: h.tx, y: h.ty, scale: 0, opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute"
          style={{ color: h.color, fontSize: h.size }}
        >
          ♥
        </motion.span>
      ))}
    </div>
  )
}

export default function DateCards({ onComplete }: DateCardsProps) {
  const [cards, setCards] = useState<CardState[]>([
    { id: 0, status: 'waiting', tapCount: 0, smashCount: 0, orderClicked: 0 },
    { id: 1, status: 'waiting', tapCount: 0, smashCount: 0, orderClicked: 0 },
    { id: 2, status: 'waiting', tapCount: 0, smashCount: 0, orderClicked: 0 },
    { id: 3, status: 'waiting', tapCount: 0, smashCount: 0, orderClicked: 0 },
  ])
  const [uniqueCardsClicked, setUniqueCardsClicked] = useState(0)
  const [speechBubble, setSpeechBubble] = useState('')
  const [characterImg, setCharacterImg] = useState('')
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([])
  const [screenShake, setScreenShake] = useState(false)
  const burstIdRef = useRef(0)

  const addBurst = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = burstIdRef.current++
    setBursts(prev => [...prev, { id, x, y }])
    setTimeout(() => setBursts(prev => prev.filter(b => b.id !== id)), 1000)
  }

  const shake = () => {
    setScreenShake(true)
    setTimeout(() => setScreenShake(false), 300)
  }

  const handleCardClick = (cardIndex: number, e: React.MouseEvent) => {
    const card = cards[cardIndex]

    // Ignore clicks on finished cards
    if (['broken', 'glued', 'opened', 'dormant'].includes(card.status)) return

    const newCards = [...cards]
    const updatedCard = { ...newCards[cardIndex] }

    // Is this a NEW card being clicked for the first time?
    if (updatedCard.orderClicked === 0) {
      const newOrder = uniqueCardsClicked + 1
      updatedCard.orderClicked = newOrder
      setUniqueCardsClicked(newOrder)

      if (newOrder === 1) {
        // 1st card: one tap → sofort Bug-Kommentar + Hinweis andere Karte probieren
        updatedCard.status = 'broken'
        shake()
        setCharacterImg('/images/Verlegenheit.png')
        setSpeechBubble('Ups... diese Date-Option hat wohl einen Bug 🐛 Probier doch eine andere Karte!')
      } else if (newOrder === 2) {
        // 2nd card: one tap → sofort Sekundenkleber-Kommentar
        updatedCard.status = 'glued'
        shake()
        setCharacterImg('/images/Verlegenheit.png')
        setSpeechBubble('Hmm... diese Date-Option klebt wohl mit Sekundenkleber fest 🫠')
      } else if (newOrder === 3) {
        // 3rd card: smash mode – viele Tipps nötig zum Aufdecken
        updatedCard.status = 'smashing'
        updatedCard.smashCount = 1
        addBurst(e)
        shake()
        setCharacterImg('/images/Leichte Freude.png')
        setSpeechBubble('Das scheint die richtige zu sein! 🎉 Drück ganz fest drauf!')

        // Vierte Karte bleibt dormant
        newCards.forEach((c, i) => {
          if (i !== cardIndex && c.status === 'waiting') {
            newCards[i] = { ...c, status: 'dormant' }
          }
        })
      }
    } else {
      // Nur bei der 3. Karte (smashing) weitere Klicks zählen
      if (updatedCard.status === 'smashing') {
        updatedCard.smashCount++
        addBurst(e)
        shake()

        if (updatedCard.smashCount >= 10) {
          updatedCard.status = 'opened'
          setSpeechBubble('')
          setCharacterImg('')
          setTimeout(() => onComplete(), 1500)
        }
      }
    }

    newCards[cardIndex] = updatedCard
    setCards(newCards)
  }

  const getCardOverlay = (card: CardState) => {
    if (card.status === 'broken') {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center bg-gray-200/60 rounded-2xl"
        >
          <span className="text-4xl">🐛</span>
          <div className="absolute inset-0 rounded-2xl"
            style={{
              background: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.04) 10px, rgba(0,0,0,0.04) 20px)',
            }}
          />
        </motion.div>
      )
    }
    if (card.status === 'glued') {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center bg-amber-100/50 rounded-2xl"
        >
          <span className="text-4xl">🧴</span>
        </motion.div>
      )
    }
    if (card.status === 'opened') {
      return (
        <motion.div
          initial={{ rotateY: 0 }}
          animate={{ rotateY: 180, scale: 1.05 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 flex items-center justify-center rounded-2xl overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #fce4ec, #f8bbd0)' }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            style={{ transform: 'rotateY(180deg)' }}
          >
            <Image
              src="/images/date.jpeg"
              alt="Date revealed!"
              width={130}
              height={130}
              className="rounded-xl object-cover"
            />
          </motion.div>
        </motion.div>
      )
    }
    return null
  }

  const getCracks = (card: CardState) => {
    if (card.status !== 'smashing' || card.smashCount < 3) return null
    const crackCount = Math.min(Math.floor(card.smashCount / 2), 5)
    return (
      <div className="absolute inset-0 pointer-events-none z-10">
        {Array.from({ length: crackCount }, (_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            className="absolute bg-white/90"
            style={{
              width: '2px',
              height: `${15 + i * 12}%`,
              left: `${20 + i * 16}%`,
              top: `${8 + i * 8}%`,
              transform: `rotate(${-25 + i * 30}deg)`,
              borderRadius: '1px',
            }}
          />
        ))}
      </div>
    )
  }

  const getProgressBar = (card: CardState) => {
    if (card.status !== 'smashing') return null
    const progress = (card.smashCount / 10) * 100
    return (
      <div className="absolute bottom-3 left-3 right-3 z-20">
        <div className="w-full h-2.5 bg-white/30 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-white rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.15 }}
          />
        </div>
        <p className="text-center text-xs text-white mt-1 font-handwritten font-bold">
          {card.smashCount}/10
        </p>
      </div>
    )
  }

  return (
    <div
      className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 30%, #f48fb1 70%, #ec407a 100%)',
        animation: screenShake ? 'screen-shake 0.3s ease-in-out' : 'none',
      }}
    >
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h1 className="font-serif text-3xl md:text-4xl text-valentine-red font-bold mb-2">
          Zieh eine Karte! 🃏
        </h1>
        <p className="font-handwritten text-xl text-valentine-red/70">
          Wähle dein Valentinstags-Date!
        </p>
      </motion.div>

      {/* Character + Speech Bubble */}
      <AnimatePresence>
        {characterImg && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex flex-col items-center mb-4"
          >
            {speechBubble && (
              <motion.div
                key={speechBubble}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-white rounded-2xl px-4 py-2.5 shadow-lg mb-2 max-w-[300px] relative"
              >
                <p className="font-handwritten text-base text-gray-800 text-center">{speechBubble}</p>
                <div className="absolute -bottom-[8px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[10px] border-t-white" />
              </motion.div>
            )}
            <Image
              src={characterImg}
              alt="Character"
              width={120}
              height={120}
              className="object-contain h-[100px] w-auto"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 gap-4 md:flex md:gap-6 max-w-[650px]">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{
              opacity: card.status === 'dormant' ? 0.4 : card.status === 'broken' || card.status === 'glued' ? 0.6 : 1,
              y: 0,
              rotate: card.status === 'smashing' ? [0, -1, 1, 0] : 0,
            }}
            transition={{
              opacity: { delay: index * 0.12, duration: 0.4 },
              y: { delay: index * 0.12 },
              rotate: { duration: 0.2, repeat: card.status === 'smashing' ? Infinity : 0 },
            }}
            whileHover={!['broken', 'glued', 'dormant', 'opened'].includes(card.status) ? { scale: 1.05, y: -5 } : {}}
            whileTap={!['broken', 'glued', 'dormant', 'opened'].includes(card.status) ? { scale: 0.95 } : {}}
            onClick={(e) => handleCardClick(index, e)}
            className={`
              relative w-[140px] h-[190px] md:w-[145px] md:h-[200px] rounded-2xl
              shadow-xl overflow-hidden select-none
              ${['broken', 'glued', 'dormant'].includes(card.status) ? 'cursor-not-allowed' : 'cursor-pointer'}
            `}
            style={{
              background: card.status === 'opened'
                ? 'transparent'
                : 'linear-gradient(135deg, #C41E3A 0%, #e91e63 100%)',
              perspective: '1000px',
            }}
          >
            {/* Card face - heart pattern + question mark */}
            {card.status !== 'opened' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="grid grid-cols-3 gap-1.5 opacity-20 p-5">
                  {Array.from({ length: 9 }, (_, i) => (
                    <span key={i} className="text-white text-base">♥</span>
                  ))}
                </div>
                <span className="absolute text-white text-5xl font-serif font-bold drop-shadow-lg">?</span>
              </div>
            )}

            {/* Status overlay */}
            {getCardOverlay(card)}

            {/* Cracks for smashing */}
            {getCracks(card)}

            {/* Progress bar */}
            {getProgressBar(card)}

            {/* Heart bursts (relative to this card) */}
            {bursts.map(burst => (
              <HeartBurst key={burst.id} x={burst.x} y={burst.y} />
            ))}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
