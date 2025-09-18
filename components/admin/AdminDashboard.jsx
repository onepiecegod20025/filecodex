'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  BarChart3, 
  Users, 
  DollarSign, 
  Package, 
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Settings,
  MessageCircle,
  Zap,
  TrendingUp,
  AlertCircle
} from 'lucide-react'

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 1247,
    totalOrders: 5893,
    pendingOrders: 23,
    completedOrders: 5870,
    revenue: 472580,
    activePackages: 5
  })
  
  const [orders, setOrders] = useState([
    {
      id: "ORD-001",
      user: "John Doe",
      package: "Basic",
      amount: 85,
      status: "pending",
      createdAt: new Date(),
      telegramId: "TG123456"
    },
    {
      id: "ORD-002", 
      user: "Sarah Ahmed",
      package: "Pro",
      amount: 160,
      status: "processing",
      createdAt: new Date(Date.now() - 86400000),
      telegramId: "TG789012"
    },
    {
      id: "ORD-003",
      user: "Mike Rahman", 
      package: "Elite",
      amount: 380,
      status: "completed",
      createdAt: new Date(Date.now() - 172800000),
      telegramId: "TG345678"
    }
  ])

  const [packages, setPackages] = useState([
    { id: 'starter', name: 'Starter', points: '1,000', price: '18', active: true, sales: 234 },
    { id: 'basic', name: 'Basic', points: '5,000', price: '85', active: true, sales: 1567 },
    { id: 'pro', name: 'Pro', points: '10,000', price: '160', active: true, sales: 892 },
    { id: 'elite', name: 'Elite', points: '25,000', price: '380', active: true, sales: 445 },
    { id: 'ultimate', name: 'Ultimate', points: '50,000', price: '720', active: true, sales: 178 }
  ])

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ))
    
    // Update stats
    if (newStatus === 'completed') {
      setStats(prev => ({
        ...prev,
        pendingOrders: prev.pendingOrders - 1,
        completedOrders: prev.completedOrders + 1
      }))
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500'
      case 'processing': return 'bg-blue-500'
      case 'completed': return 'bg-green-500'
      case 'cancelled': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400">Manage PointVault operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge className="bg-green-500">Live</Badge>
            <Button variant="outline">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { 
              title: "Total Users", 
              value: stats.totalUsers.toLocaleString(), 
              icon: Users, 
              change: "+12%",
              color: "from-blue-500 to-cyan-500"
            },
            { 
              title: "Total Orders", 
              value: stats.totalOrders.toLocaleString(), 
              icon: Package, 
              change: "+8%",
              color: "from-purple-500 to-pink-500"
            },
            { 
              title: "Revenue", 
              value: `${stats.revenue.toLocaleString()} BDT`, 
              icon: DollarSign, 
              change: "+15%",
              color: "from-emerald-500 to-teal-500"
            },
            { 
              title: "Pending Orders", 
              value: stats.pendingOrders, 
              icon: Clock, 
              change: "-5%",
              color: "from-amber-500 to-orange-500"
            }
          ].map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-gray-700 bg-gray-800/50 backdrop-blur-sm hover:bg-gray-800/70 transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-300">
                    {stat.title}
                  </CardTitle>
                  <div className={`w-8 h-8 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <p className="text-xs text-green-400">
                    {stat.change} from last month
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-gray-800">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="packages">Packages</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="support">Support</TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            <Card className="border-gray-700 bg-gray-800/50">
              <CardHeader>
                <CardTitle className="text-white">Recent Orders</CardTitle>
                <CardDescription>Manage and track customer orders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orders.map((order) => (
                    <motion.div
                      key={order.id}
                      className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(order.status)}`} />
                        <div>
                          <div className="font-medium text-white">{order.id}</div>
                          <div className="text-sm text-gray-400">{order.user} • {order.package}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-medium text-white">{order.amount} BDT</div>
                          <div className="text-sm text-gray-400">{order.telegramId}</div>
                        </div>
                        
                        <div className="flex space-x-2">
                          {order.status === 'pending' && (
                            <Button 
                              size="sm" 
                              onClick={() => updateOrderStatus(order.id, 'processing')}
                            >
                              Process
                            </Button>
                          )}
                          {order.status === 'processing' && (
                            <Button 
                              size="sm" 
                              onClick={() => updateOrderStatus(order.id, 'completed')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Complete
                            </Button>
                          )}
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Packages Tab */}
          <TabsContent value="packages" className="space-y-4">
            <Card className="border-gray-700 bg-gray-800/50">
              <CardHeader>
                <CardTitle className="text-white">Package Management</CardTitle>
                <CardDescription>Configure pricing and availability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {packages.map((pkg) => (
                    <motion.div
                      key={pkg.id}
                      className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg"
                      whileHover={{ scale: 1.01 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-4 h-4 rounded-full ${pkg.active ? 'bg-green-500' : 'bg-red-500'}`} />
                        <div>
                          <div className="font-medium text-white">{pkg.name}</div>
                          <div className="text-sm text-gray-400">{pkg.points} points • {pkg.sales} sales</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="font-medium text-white">{pkg.price} BDT</div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant={pkg.active ? "destructive" : "default"}
                          >
                            {pkg.active ? "Disable" : "Enable"}
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-gray-700 bg-gray-800/50">
                <CardHeader>
                  <CardTitle className="text-white">Revenue Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-gray-400">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Revenue analytics chart would be here</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-gray-700 bg-gray-800/50">
                <CardHeader>
                  <CardTitle className="text-white">User Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-gray-400">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>User growth chart would be here</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Support Tab */}
          <TabsContent value="support" className="space-y-4">
            <Card className="border-gray-700 bg-gray-800/50">
              <CardHeader>
                <CardTitle className="text-white">Telegram Support</CardTitle>
                <CardDescription>Manage customer support tickets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <MessageCircle className="w-5 h-5 text-blue-400" />
                      <div>
                        <div className="font-medium text-white">Active Support Chats</div>
                        <div className="text-sm text-gray-400">12 open tickets</div>
                      </div>
                    </div>
                    <Button>View All</Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Zap className="w-5 h-5 text-yellow-400" />
                      <div>
                        <div className="font-medium text-white">Telegram Bot Status</div>
                        <div className="text-sm text-green-400">Online and responding</div>
                      </div>
                    </div>
                    <Badge className="bg-green-500">Active</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default AdminDashboard