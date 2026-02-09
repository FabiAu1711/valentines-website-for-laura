'use client'

import { motion } from 'framer-motion'

interface SpeechBubbleProps {
  text: string
  position?: 'bottom' | 'top'
}

export default function SpeechBubble({ text, position = 'bottom' }: SpeechBubbleProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="relative bg-white rounded-[20px] px-5 py-3 shadow-lg max-w-[280px] mx-auto"
    >
      <p className="text-gray-800 text-center font-handwritten text-lg">{text}</p>
      <div
        className={`absolute left-1/2 -translate-x-1/2 w-0 h-0 
          border-l-[10px] border-l-transparent 
          border-r-[10px] border-r-transparent 
          ${position === 'bottom' 
            ? '-bottom-[10px] border-t-[12px] border-t-white' 
            : '-top-[10px] border-b-[12px] border-b-white'
          }`}
      />
    </motion.div>
  )
}
