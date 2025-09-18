'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { toast } from 'sonner'

const WebSocketContext = createContext()

export const useWebSocket = () => {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider')
  }
  return context
}

export const WebSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [orderUpdates, setOrderUpdates] = useState([])

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000', {
      path: '/api/socket',
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      setConnected(true)
      console.log('Connected to WebSocket server')
      toast.success('Connected to real-time updates')
    })

    newSocket.on('disconnect', () => {
      setConnected(false)
      console.log('Disconnected from WebSocket server')
      toast.error('Lost connection to real-time updates')
    })

    newSocket.on('orderUpdate', (data) => {
      console.log('Order update received:', data)
      setOrderUpdates(prev => [...prev, data])
      
      // Show toast notification for order updates
      if (data.status === 'completed') {
        toast.success(`Order ${data.orderId} completed!`, {
          description: `Your ${data.packageName} package is ready`
        })
      } else if (data.status === 'processing') {
        toast.info(`Order ${data.orderId} is being processed`, {
          description: 'We\'ll notify you when it\'s complete'
        })
      }
    })

    newSocket.on('pointsAdded', (data) => {
      console.log('Points added:', data)
      toast.success(`+${data.points} points added to your account!`, {
        description: `Total balance: ${data.totalBalance} points`
      })
    })

    newSocket.on('levelUp', (data) => {
      console.log('Level up:', data)
      toast.success(`Congratulations! You reached Level ${data.newLevel}!`, {
        description: `Unlock new features and benefits`
      })
    })

    newSocket.on('socialProof', (data) => {
      console.log('Social proof:', data)
      if (Math.random() > 0.7) { // Show only 30% of social proof notifications
        toast.info(`${data.userName} just ordered ${data.packageName}`, {
          description: `${data.location} • ${data.timeAgo}`,
          duration: 3000
        })
      }
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [])

  const subscribeToOrder = (orderId) => {
    if (socket) {
      socket.emit('subscribeToOrder', orderId)
    }
  }

  const unsubscribeFromOrder = (orderId) => {
    if (socket) {
      socket.emit('unsubscribeFromOrder', orderId)
    }
  }

  const sendMessage = (event, data) => {
    if (socket && connected) {
      socket.emit(event, data)
    }
  }

  // Simulate social proof notifications (in real app, this would come from server)
  useEffect(() => {
    const interval = setInterval(() => {
      if (connected && Math.random() > 0.8) {
        const users = ['Sarah K.', 'Ahmed R.', 'Mike L.', 'Lisa P.', 'John D.']
        const packages = ['Basic', 'Pro', 'Elite', 'Starter', 'Ultimate']
        const locations = ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna']
        
        const socialProofData = {
          userName: users[Math.floor(Math.random() * users.length)],
          packageName: packages[Math.floor(Math.random() * packages.length)],
          location: locations[Math.floor(Math.random() * locations.length)],
          timeAgo: 'just now'
        }
        
        toast.info(`${socialProofData.userName} just ordered ${socialProofData.packageName}`, {
          description: `${socialProofData.location} • ${socialProofData.timeAgo}`,
          duration: 3000
        })
      }
    }, 15000) // Every 15 seconds

    return () => clearInterval(interval)
  }, [connected])

  const value = {
    socket,
    connected,
    orderUpdates,
    subscribeToOrder,
    unsubscribeFromOrder,
    sendMessage
  }

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  )
}