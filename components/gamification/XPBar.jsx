'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Trophy, Star, Zap, Crown, Target } from 'lucide-react'

const levelIcons = {
  1: Star,
  2: Zap, 
  3: Trophy,
  4: Crown,
  5: Target
}

const levelNames = {
  1: "Starter",
  2: "Rising",
  3: "Pro",
  4: "Elite", 
  5: "Ultimate"
}

const levelColors = {
  1: "from-blue-500 to-cyan-500",
  2: "from-purple-500 to-pink-500", 
  3: "from-amber-500 to-orange-500",
  4: "from-emerald-500 to-teal-500",
  5: "from-rose-500 to-red-500"
}

const XPBar = ({ currentXP, level, className = "" }) => {
  const [displayXP, setDisplayXP] = useState(0)
  const [showLevelUp, setShowLevelUp] = useState(false)
  const [previousLevel, setPreviousLevel] = useState(level)
  
  const xpForNextLevel = level * 1000
  const xpProgress = (currentXP % 1000) / 10 // Convert to percentage
  const CurrentIcon = levelIcons[Math.min(level, 5)]
  const currentLevelName = levelNames[Math.min(level, 5)]
  const currentLevelColor = levelColors[Math.min(level, 5)]
  
  useEffect(() => {
    // Animate XP counting up
    let start = displayXP
    let end = currentXP
    let duration = 1000
    let startTime = Date.now()
    
    const animate = () => {
      const now = Date.now()
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      const easeOut = 1 - Math.pow(1 - progress, 3)
      const current = start + (end - start) * easeOut
      
      setDisplayXP(Math.floor(current))
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    requestAnimationFrame(animate)
  }, [currentXP])
  
  useEffect(() => {
    if (level > previousLevel) {
      setShowLevelUp(true)
      setPreviousLevel(level)
      setTimeout(() => setShowLevelUp(false), 3000)
    }
  }, [level, previousLevel])

  return (
    <div className={`relative ${className}`}>
      <div className="flex items-center space-x-3 mb-2">
        <motion.div 
          className={`w-10 h-10 bg-gradient-to-br ${currentLevelColor} rounded-full flex items-center justify-center shadow-lg`}
          whileHover={{ scale: 1.1, rotate: 10 }}
          whileTap={{ scale: 0.95 }}
        >
          <CurrentIcon className="w-5 h-5 text-white" />
        </motion.div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <Badge variant="outline" className="text-xs font-medium">
              Level {level} - {currentLevelName}
            </Badge>
            <span className="text-xs text-gray-400">
              {displayXP % 1000}/{xpForNextLevel} XP
            </span>
          </div>
          
          <div className="relative">
            <Progress value={xpProgress} className="h-3" />
            <motion.div
              className={`absolute inset-0 h-3 bg-gradient-to-r ${currentLevelColor} rounded-full opacity-50`}
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
      
      {/* Level Up Animation */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -20 }}
            className="absolute inset-0 flex items-center justify-center z-10"
          >
            <motion.div
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-2xl"
              animate={{ 
                scale: [1, 1.1, 1],
                rotateZ: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 0.6, 
                repeat: 3,
                ease: "easeInOut"
              }}
            >
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5" />
                <span className="font-bold">LEVEL UP!</span>
                <Trophy className="w-5 h-5" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* XP Gain Animation */}
      <motion.div
        className="absolute -top-8 right-0 text-green-400 font-bold text-sm pointer-events-none"
        initial={{ opacity: 0, y: 0 }}
        animate={{ opacity: [0, 1, 0], y: [0, -20, -40] }}
        transition={{ duration: 2 }}
        key={displayXP}
      >
        +{Math.max(0, currentXP - (displayXP - 100))} XP
      </motion.div>
    </div>
  )
}

export default XPBar