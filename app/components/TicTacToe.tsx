'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import HeartRain from './HeartRain'

type CellValue = '♥' | '✕' | null
type Board = CellValue[]

const WINNING_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],             // diagonals
]

function checkWinner(board: Board): { winner: CellValue; combo: number[] | null } {
  for (const combo of WINNING_COMBOS) {
    const [a, b, c] = combo
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo }
    }
  }
  return { winner: null, combo: null }
}

function getComputerMove(board: Board): number {
  const available = board.map((v, i) => v === null ? i : -1).filter(i => i !== -1)
  if (available.length === 0) return -1

  // NEVER block the player's winning move
  // NEVER pick a winning move for computer
  const safeMoves = available.filter(move => {
    const testBoard = [...board]
    // Don't pick a move that wins for the computer
    testBoard[move] = '✕'
    const { winner: compWin } = checkWinner(testBoard)
    if (compWin === '✕') return false
    return true
  })

  // Also avoid blocking player
  const nonBlockingMoves = safeMoves.filter(move => {
    // Check if player could win here
    const testBoard = [...board]
    testBoard[move] = '♥'
    const { winner: playerWin } = checkWinner(testBoard)
    // If player would win here, DON'T block it
    if (playerWin === '♥') return false
    return true
  })

  // Prefer non-blocking moves, if all moves block, use safe moves, else any available
  const pool = nonBlockingMoves.length > 0 ? nonBlockingMoves : safeMoves.length > 0 ? safeMoves : available

  // Prefer corners, then edges (avoid center to make it easier for player)
  const corners = pool.filter(m => [0, 2, 6, 8].includes(m))
  const edges = pool.filter(m => [1, 3, 5, 7].includes(m))

  if (edges.length > 0) return edges[Math.floor(Math.random() * edges.length)]
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)]
  return pool[Math.floor(Math.random() * pool.length)]
}

// Calculate winning line geometry
function getWinLineGeometry(combo: number[]) {
  const positions = combo.map(i => ({
    row: Math.floor(i / 3),
    col: i % 3,
  }))

  const cellSize = 100 / 3

  const startY = positions[0].row * cellSize + cellSize / 2
  const startX = positions[0].col * cellSize + cellSize / 2
  const endY = positions[2].row * cellSize + cellSize / 2
  const endX = positions[2].col * cellSize + cellSize / 2

  const length = Math.sqrt((endX - startX) ** 2 + (endY - startY) ** 2)
  const angle = Math.atan2(endY - startY, endX - startX) * (180 / Math.PI)

  return { startX, startY, length, angle }
}

interface TicTacToeProps {
  onComplete: () => void
}

export default function TicTacToe({ onComplete }: TicTacToeProps) {
  const [board, setBoard] = useState<Board>(Array(9).fill(null))
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [winCombo, setWinCombo] = useState<number[] | null>(null)
  const [showCongrats, setShowCongrats] = useState(false)
  const [showSubtext, setShowSubtext] = useState(false)
  const [showContinue, setShowContinue] = useState(false)
  const [showHearts, setShowHearts] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const handleCellClick = useCallback((index: number) => {
    if (board[index] || !isPlayerTurn || gameOver) return

    const newBoard = [...board]
    newBoard[index] = '♥'
    setBoard(newBoard)
    setIsPlayerTurn(false)

    // Check if player won
    const { winner, combo } = checkWinner(newBoard)
    if (winner === '♥' && combo) {
      setWinCombo(combo)
      setGameOver(true)
      setShowHearts(true)
      setTimeout(() => setShowCongrats(true), 1000)
      setTimeout(() => setShowSubtext(true), 1800)
      setTimeout(() => setShowContinue(true), 3000)
      return
    }

    // Check for draw
    if (newBoard.every(cell => cell !== null)) {
      // Reset silently
      setTimeout(() => {
        setBoard(Array(9).fill(null))
        setIsPlayerTurn(true)
      }, 1000)
      return
    }
  }, [board, isPlayerTurn, gameOver])

  // Computer move
  useEffect(() => {
    if (isPlayerTurn || gameOver) return
    if (board.every(cell => cell !== null)) return

    const timer = setTimeout(() => {
      const move = getComputerMove(board)
      if (move === -1) return

      const newBoard = [...board]
      newBoard[move] = '✕'
      setBoard(newBoard)

      // Check for draw after computer move
      if (newBoard.every(cell => cell !== null)) {
        const { winner } = checkWinner(newBoard)
        if (!winner) {
          setTimeout(() => {
            setBoard(Array(9).fill(null))
            setIsPlayerTurn(true)
          }, 1000)
          return
        }
      }

      setIsPlayerTurn(true)
    }, 800)

    return () => clearTimeout(timer)
  }, [isPlayerTurn, board, gameOver])

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 relative bg-[#F9D5D3]">
      {showHearts && <HeartRain count={60} />}

      {/* Congratulations text */}
      <div className="h-20 flex items-center justify-center mb-4">
        <AnimatePresence>
          {showCongrats && (
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="font-serif text-3xl md:text-5xl text-valentine-red font-bold"
            >
              Congratulations
            </motion.h1>
          )}
        </AnimatePresence>
      </div>

      {/* Game Board */}
      <div className="relative w-[85vw] max-w-[400px] aspect-square">
        {/* Grid */}
        <div className="grid grid-cols-3 grid-rows-3 w-full h-full gap-0">
          {board.map((cell, index) => (
            <button
              key={index}
              onClick={() => handleCellClick(index)}
              className={`
                relative flex items-center justify-center
                text-4xl md:text-6xl
                transition-all duration-150
                ${index % 3 !== 2 ? 'border-r-[3px] border-white/80' : ''}
                ${index < 6 ? 'border-b-[3px] border-white/80' : ''}
                ${!cell && isPlayerTurn && !gameOver ? 'hover:bg-white/20 active:scale-95 cursor-pointer' : 'cursor-default'}
              `}
              disabled={!!cell || !isPlayerTurn || gameOver}
            >
              <AnimatePresence>
                {cell === '♥' && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    className="text-valentine-red drop-shadow-md"
                    style={{ fontSize: 'inherit' }}
                  >
                    ♥
                  </motion.span>
                )}
                {cell === '✕' && (
                  <motion.span
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="text-valentine-hot/70 font-bold"
                    style={{ fontSize: 'inherit', transform: 'rotate(-8deg)' }}
                  >
                    ✕
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>

        {/* Winning line */}
        {winCombo && (() => {
          const { startX, startY, length, angle } = getWinLineGeometry(winCombo)
          return (
            <div
              style={{
                position: 'absolute',
                top: `${startY}%`,
                left: `${startX}%`,
                width: `${length}%`,
                height: '4px',
                transformOrigin: '0 50%',
                transform: `rotate(${angle}deg)`,
                zIndex: 10,
              }}
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#C41E3A',
                  borderRadius: '2px',
                  transformOrigin: '0 50%',
                }}
              />
            </div>
          )
        })()}
      </div>

      {/* Subtext */}
      <div className="h-24 flex flex-col items-center justify-center mt-4 gap-3">
        <AnimatePresence>
          {showSubtext ? (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-serif text-xl md:text-3xl text-valentine-red italic"
            >
              You Won My Heart
            </motion.p>
          ) : !gameOver ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              className="font-handwritten text-lg text-valentine-red/60"
            >
              Tap to place your ♥
            </motion.p>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {showContinue && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onComplete}
              className="mt-2 px-8 py-3 bg-valentine-red text-white rounded-full font-serif text-lg shadow-lg hover:shadow-xl transition-shadow"
            >
              Continue →
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
