'use client'

import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text, Box, Float, Environment } from '@react-three/drei'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Zap } from 'lucide-react'

const FloatingCard3D = ({ position, color, text }) => {
  const meshRef = useRef()
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.1
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.1
    }
  })

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
      <Box ref={meshRef} position={position} args={[1, 0.05, 1.5]}>
        <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
      </Box>
      <Text
        position={[position[0], position[1] + 0.1, position[2]]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {text}
      </Text>
    </Float>
  )
}

const PackageCard3D = ({ pkg, index, onSelect }) => {
  const [isHovered, setIsHovered] = useState(false)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]))
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]))

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left - rect.width / 2) / rect.width
    const y = (event.clientY - rect.top - rect.height / 2) / rect.height
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      style={{
        perspective: 1000,
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative group"
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ scale: 1.05 }}
        className="relative"
      >
        <Card className={`relative overflow-hidden border-2 ${pkg.popular ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-gray-800'} transition-all duration-500 hover:shadow-2xl backdrop-blur-sm bg-gradient-to-br from-gray-900/80 to-gray-800/80`}>
          {pkg.popular && (
            <div className="absolute top-0 right-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 text-xs font-medium rounded-bl-lg z-10">
              Most Popular
            </div>
          )}
          
          {/* 3D Canvas Background */}
          <div className="absolute inset-0 opacity-20">
            <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} />
              <FloatingCard3D 
                position={[0, 0, 0]} 
                color={pkg.gradient.includes('blue') ? '#3b82f6' : pkg.gradient.includes('purple') ? '#8b5cf6' : '#f59e0b'} 
                text={pkg.points}
              />
              <Environment preset="city" />
            </Canvas>
          </div>
          
          <div className="relative z-10">
            <CardHeader className="text-center pb-2">
              <motion.div 
                className={`w-16 h-16 bg-gradient-to-br ${pkg.gradient} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.6 }}
              >
                <pkg.icon className="w-8 h-8 text-white" />
              </motion.div>
              <CardTitle className="text-xl">{pkg.name}</CardTitle>
              <CardDescription>Perfect for growth</CardDescription>
            </CardHeader>
            
            <CardContent className="text-center pb-2">
              <motion.div 
                className="mb-4"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-3xl font-bold text-blue-400">{pkg.points}</div>
                <div className="text-sm text-gray-400">Social Points</div>
              </motion.div>
              
              <div className="mb-4">
                <span className="text-2xl font-bold">{pkg.price}</span>
                <span className="text-gray-400 ml-1">BDT</span>
              </div>

              <ul className="space-y-2 text-sm text-gray-300">
                {pkg.features.map((feature, i) => (
                  <motion.li 
                    key={i} 
                    className="flex items-center"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    {feature}
                  </motion.li>
                ))}
              </ul>
            </CardContent>
            
            <CardFooter>
              <motion.div className="w-full">
                <Button 
                  className={`w-full ${pkg.popular ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700' : ''} relative overflow-hidden`}
                  onClick={() => onSelect(pkg)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.6 }}
                  />
                  <Zap className="w-4 h-4 mr-2" />
                  Get Started
                </Button>
              </motion.div>
            </CardFooter>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  )
}

export default PackageCard3D