'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

interface CharacterImageProps {
  src: string
  alt: string
  size?: number
  wiggle?: boolean
  className?: string
}

export default function CharacterImage({ src, alt, size = 200, wiggle = false, className = '' }: CharacterImageProps) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className={`relative ${className}`}
      style={{
        animation: wiggle ? 'fast-wiggle 0.15s ease-in-out infinite' : 'none',
      }}
    >
      <Image
        src={src}
        alt={alt}
        width={size}
        height={size}
        className="object-contain"
        priority
      />
    </motion.div>
  )
}
