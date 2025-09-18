import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'
import { Server } from 'socket.io'
import TelegramBot from 'node-telegram-bot-api'

// MongoDB connection
let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME || 'pointvault')
  }
  return db
}

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // Root endpoint - GET /api/
    if (route === '/' && method === 'GET') {
      return handleCORS(NextResponse.json({ 
        message: "PointVault API v1.0",
        status: "active",
        timestamp: new Date().toISOString()
      }))
    }

    // User Authentication Endpoints
    if (route === '/auth/register' && method === 'POST') {
      const body = await request.json()
      
      const { name, email, password } = body
      if (!name || !email || !password) {
        return handleCORS(NextResponse.json(
          { error: "Name, email, and password are required" }, 
          { status: 400 }
        ))
      }

      // Check if user already exists
      const existingUser = await db.collection('users').findOne({ email })
      if (existingUser) {
        return handleCORS(NextResponse.json(
          { error: "User already exists with this email" }, 
          { status: 409 }
        ))
      }

      const user = {
        id: uuidv4(),
        name,
        email,
        password, // In production, hash this password
        balance: 0,
        level: 1,
        xp: 0,
        createdAt: new Date(),
        avatar: null
      }

      await db.collection('users').insertOne(user)
      
      // Remove password from response
      const { password: _, ...userResponse } = user
      return handleCORS(NextResponse.json(userResponse))
    }

    if (route === '/auth/login' && method === 'POST') {
      const body = await request.json()
      
      const { email, password } = body
      if (!email || !password) {
        return handleCORS(NextResponse.json(
          { error: "Email and password are required" }, 
          { status: 400 }
        ))
      }

      const user = await db.collection('users').findOne({ email, password })
      if (!user) {
        return handleCORS(NextResponse.json(
          { error: "Invalid email or password" }, 
          { status: 401 }
        ))
      }

      // Remove password from response
      const { password: _, ...userResponse } = user
      return handleCORS(NextResponse.json(userResponse))
    }

    // Package Management
    if (route === '/packages' && method === 'GET') {
      const packages = [
        {
          id: 'starter',
          name: 'Starter',
          points: '1,000',
          price: '18',
          popular: false,
          features: ['Basic engagement boost', 'Manual delivery', '24/7 support'],
          active: true
        },
        {
          id: 'basic',
          name: 'Basic',
          points: '5,000',
          price: '85',
          popular: true,
          features: ['Enhanced visibility', 'Priority processing', 'Analytics dashboard'],
          active: true
        },
        {
          id: 'pro',
          name: 'Pro',
          points: '10,000',
          price: '160',
          popular: false,
          features: ['Professional growth', 'Advanced targeting', 'Custom scheduling'],
          active: true
        },
        {
          id: 'elite',
          name: 'Elite',
          points: '25,000',
          price: '380',
          popular: false,
          features: ['Elite status', 'Premium support', 'Growth optimization'],
          active: true
        },
        {
          id: 'ultimate',
          name: 'Ultimate',
          points: '50,000',
          price: '720',
          popular: false,
          features: ['Ultimate power', 'VIP treatment', 'Dedicated manager'],
          active: true
        }
      ]

      return handleCORS(NextResponse.json(packages))
    }

    // Order Management
    if (route === '/orders' && method === 'POST') {
      const body = await request.json()
      
      const { userId, packageId, socialProfile, postUrl, serviceType, paymentScreenshot } = body
      
      if (!userId || !packageId || !socialProfile || !serviceType) {
        return handleCORS(NextResponse.json(
          { error: "Missing required fields" }, 
          { status: 400 }
        ))
      }

      const order = {
        id: uuidv4(),
        userId,
        packageId,
        socialProfile,
        postUrl,
        serviceType,
        paymentScreenshot,
        status: 'pending',
        progress: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        telegramSupportId: `TG${Date.now().toString().slice(-6)}` // Generate support ticket ID
      }

      await db.collection('orders').insertOne(order)
      return handleCORS(NextResponse.json(order))
    }

    if (route === '/orders' && method === 'GET') {
      const url = new URL(request.url)
      const userId = url.searchParams.get('userId')
      
      if (!userId) {
        return handleCORS(NextResponse.json(
          { error: "userId parameter is required" }, 
          { status: 400 }
        ))
      }

      const orders = await db.collection('orders')
        .find({ userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray()

      // Remove MongoDB's _id field from response
      const cleanedOrders = orders.map(({ _id, ...rest }) => rest)
      
      return handleCORS(NextResponse.json(cleanedOrders))
    }

    // Update order status (for admin/automation)
    if (route.startsWith('/orders/') && method === 'PUT') {
      const orderId = route.split('/')[2]
      const body = await request.json()
      
      const { status, progress } = body
      
      if (!status && progress === undefined) {
        return handleCORS(NextResponse.json(
          { error: "Status or progress is required" }, 
          { status: 400 }
        ))
      }

      const updateData = {
        updatedAt: new Date()
      }
      
      if (status) updateData.status = status
      if (progress !== undefined) updateData.progress = progress

      const result = await db.collection('orders').updateOne(
        { id: orderId },
        { $set: updateData }
      )

      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: "Order not found" }, 
          { status: 404 }
        ))
      }

      return handleCORS(NextResponse.json({ success: true }))
    }

    // User Profile Management
    if (route.startsWith('/users/') && method === 'GET') {
      const userId = route.split('/')[2]
      
      const user = await db.collection('users').findOne({ id: userId })
      if (!user) {
        return handleCORS(NextResponse.json(
          { error: "User not found" }, 
          { status: 404 }
        ))
      }

      // Remove password from response
      const { password: _, ...userResponse } = user
      return handleCORS(NextResponse.json(userResponse))
    }

    if (route.startsWith('/users/') && method === 'PUT') {
      const userId = route.split('/')[2]
      const body = await request.json()
      
      const allowedUpdates = ['name', 'avatar', 'balance', 'level', 'xp']
      const updates = {}
      
      Object.keys(body).forEach(key => {
        if (allowedUpdates.includes(key)) {
          updates[key] = body[key]
        }
      })

      if (Object.keys(updates).length === 0) {
        return handleCORS(NextResponse.json(
          { error: "No valid fields to update" }, 
          { status: 400 }
        ))
      }

      updates.updatedAt = new Date()

      const result = await db.collection('users').updateOne(
        { id: userId },
        { $set: updates }
      )

      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: "User not found" }, 
          { status: 404 }
        ))
      }

      return handleCORS(NextResponse.json({ success: true }))
    }

    // Analytics endpoints
    if (route === '/analytics/dashboard' && method === 'GET') {
      const url = new URL(request.url)
      const userId = url.searchParams.get('userId')
      
      if (!userId) {
        return handleCORS(NextResponse.json(
          { error: "userId parameter is required" }, 
          { status: 400 }
        ))
      }

      // Get user stats
      const user = await db.collection('users').findOne({ id: userId })
      const totalOrders = await db.collection('orders').countDocuments({ userId })
      const completedOrders = await db.collection('orders').countDocuments({ userId, status: 'completed' })
      const pendingOrders = await db.collection('orders').countDocuments({ userId, status: 'pending' })
      
      // Calculate total spent
      const orders = await db.collection('orders').find({ userId }).toArray()
      const totalSpent = orders.reduce((sum, order) => {
        // Would need to lookup package price, simplified for now
        return sum + 100 // placeholder
      }, 0)

      const analytics = {
        user: user ? { ...user, password: undefined } : null,
        stats: {
          totalOrders,
          completedOrders,
          pendingOrders,
          totalSpent,
          currentLevel: user?.level || 1,
          currentXP: user?.xp || 0,
          balance: user?.balance || 0
        },
        recentActivity: orders.slice(0, 5).map(({ _id, ...rest }) => rest)
      }

      return handleCORS(NextResponse.json(analytics))
    }

    // Admin endpoints (simplified for MVP)
    if (route === '/admin/orders' && method === 'GET') {
      const orders = await db.collection('orders')
        .find({})
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray()

      const cleanedOrders = orders.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedOrders))
    }

    if (route === '/admin/stats' && method === 'GET') {
      const totalUsers = await db.collection('users').countDocuments()
      const totalOrders = await db.collection('orders').countDocuments()
      const pendingOrders = await db.collection('orders').countDocuments({ status: 'pending' })
      const completedOrders = await db.collection('orders').countDocuments({ status: 'completed' })

      const stats = {
        totalUsers,
        totalOrders,
        pendingOrders,
        completedOrders,
        revenue: completedOrders * 100, // Simplified calculation
        timestamp: new Date()
      }

      return handleCORS(NextResponse.json(stats))
    }

    // File upload endpoint (placeholder)
    if (route === '/upload' && method === 'POST') {
      // For MVP, just return success
      // In production, implement proper file handling with multer or similar
      return handleCORS(NextResponse.json({ 
        success: true, 
        message: "File upload would be implemented here",
        uploadId: uuidv4()
      }))
    }

    // Telegram support ticket generation
    if (route === '/support/telegram' && method === 'POST') {
      const body = await request.json()
      const { userId, orderId, message } = body

      const ticket = {
        id: uuidv4(),
        telegramId: `TG${Date.now().toString().slice(-6)}`,
        userId,
        orderId,
        message,
        status: 'open',
        createdAt: new Date()
      }

      await db.collection('support_tickets').insertOne(ticket)
      return handleCORS(NextResponse.json(ticket))
    }

    // Health check
    if (route === '/health' && method === 'GET') {
      return handleCORS(NextResponse.json({ 
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString()
      }))
    }

    // Route not found
    return handleCORS(NextResponse.json(
      { error: `Route ${route} not found` }, 
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: "Internal server error", details: error.message }, 
      { status: 500 }
    ))
  }
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute