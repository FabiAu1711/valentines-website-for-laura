'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import TicTacToe from './components/TicTacToe'
import ValentineQuestion from './components/ValentineQuestion'
import DateCards from './components/DateCards'
import DateReveal from './components/DateReveal'

type Screen = 'tictactoe' | 'valentine' | 'datecards' | 'datereveal'

const screenVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('tictactoe')

  return (
    <main className="min-h-[100dvh] overflow-hidden">
      <AnimatePresence mode="wait">
        {currentScreen === 'tictactoe' && (
          <motion.div
            key="tictactoe"
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5 }}
          >
            <TicTacToe onComplete={() => setCurrentScreen('valentine')} />
          </motion.div>
        )}

        {currentScreen === 'valentine' && (
          <motion.div
            key="valentine"
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5 }}
          >
            <ValentineQuestion onComplete={() => setCurrentScreen('datecards')} />
          </motion.div>
        )}

        {currentScreen === 'datecards' && (
          <motion.div
            key="datecards"
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5 }}
          >
            <DateCards onComplete={() => setCurrentScreen('datereveal')} />
          </motion.div>
        )}

        {currentScreen === 'datereveal' && (
          <motion.div
            key="datereveal"
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.5 }}
          >
            <DateReveal />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
