'use client'

import { useRef, useState, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Text, Sphere, Float, Environment, Stars, OrbitControls } from '@react-three/drei'
import { motion } from 'framer-motion'
import * as THREE from 'three'

const SocialIcon = ({ position, icon, color, onClick }) => {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [clicked, setClicked] = useState(false)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.2
    }
  })

  const handleClick = () => {
    setClicked(true)
    onClick?.()
    setTimeout(() => setClicked(false), 1000)
  }

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={0.5}>
      <Sphere
        ref={meshRef}
        position={position}
        args={[0.5, 32, 32]}
        scale={hovered ? 1.2 : clicked ? 1.5 : 1}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={color}
          metalness={0.8}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={hovered ? 0.3 : 0.1}
        />
      </Sphere>
      <Text
        position={[position[0], position[1] - 0.8, position[2]]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {icon}
      </Text>
    </Float>
  )
}

const ParticleField = () => {
  const points = useRef()
  const { size } = useThree()
  const [positions, colors] = useMemo(() => {
    const positions = new Float32Array(2000 * 3)
    const colors = new Float32Array(2000 * 3)
    
    for (let i = 0; i < 2000; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20  
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20
      
      const color = new THREE.Color()
      color.setHSL(0.6 + Math.random() * 0.2, 0.8, 0.5)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    
    return [positions, colors]
  }, [])

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.y = state.clock.elapsedTime * 0.05
    }
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2000}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={2000}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.02} vertexColors />
    </points>
  )
}

const PointExplosion = ({ trigger, onComplete }) => {
  const groupRef = useRef()
  const particlesRef = useRef()
  
  useFrame((state) => {
    if (trigger && particlesRef.current) {
      const particles = particlesRef.current.geometry.attributes.position.array
      for (let i = 0; i < particles.length; i += 3) {
        particles[i] += (Math.random() - 0.5) * 0.1
        particles[i + 1] += (Math.random() - 0.5) * 0.1
        particles[i + 2] += (Math.random() - 0.5) * 0.1
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  const [positions] = useMemo(() => {
    const positions = new Float32Array(500 * 3)
    for (let i = 0; i < 500; i++) {
      const radius = Math.random() * 2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = radius * Math.cos(phi)
    }
    return [positions]
  }, [trigger])

  if (!trigger) return null

  return (
    <group ref={groupRef}>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={500}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#3b82f6" />
      </points>
    </group>
  )
}

const HeroWebGL = () => {
  const [explosionTrigger, setExplosionTrigger] = useState(false)
  
  const handleIconClick = () => {
    setExplosionTrigger(true)
    setTimeout(() => setExplosionTrigger(false), 2000)
  }

  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 10], fov: 60 }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} color="#3b82f6" intensity={1} />
        <pointLight position={[-10, -10, -10]} color="#8b5cf6" intensity={0.5} />
        
        <ParticleField />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade />
        
        <SocialIcon
          position={[-3, 2, 0]}
          icon="📘"
          color="#4267B2"
          onClick={handleIconClick}
        />
        <SocialIcon
          position={[3, -1, 0]}
          icon="📷"
          color="#E4405F"
          onClick={handleIconClick}
        />
        <SocialIcon
          position={[0, 3, -2]}
          icon="🐦"
          color="#1DA1F2"
          onClick={handleIconClick}
        />
        <SocialIcon
          position={[-2, -2, 1]}
          icon="💼"
          color="#0077B5"
          onClick={handleIconClick}
        />
        <SocialIcon
          position={[4, 1, -1]}
          icon="🎵"
          color="#FF0050"
          onClick={handleIconClick}
        />
        
        <PointExplosion 
          trigger={explosionTrigger} 
          onComplete={() => setExplosionTrigger(false)}
        />
        
        <Environment preset="city" />
      </Canvas>
    </div>
  )
}

export default HeroWebGL