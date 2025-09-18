'use client'

import { useState, useEffect, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'

// Dynamic imports for 3D components
const PackageCard3D = dynamic(() => import('@/components/3d/PackageCard3D'), { 
  ssr: false,
  loading: () => <div className="w-full h-48 bg-gray-800 rounded-lg animate-pulse" />
})
const HeroWebGL = dynamic(() => import('@/components/3d/HeroWebGL'), { 
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20" />
})
const XPBar = dynamic(() => import('@/components/gamification/XPBar'), { 
  ssr: false,
  loading: () => <div className="w-full h-16 bg-gray-800 rounded animate-pulse" />
})
const AdminDashboard = dynamic(() => import('@/components/admin/AdminDashboard'), { 
  ssr: false,
  loading: () => <div className="w-full h-screen bg-gray-900 animate-pulse" />
})
const WebSocketProvider = dynamic(() => import('@/components/realtime/WebSocketProvider').then(mod => mod.WebSocketProvider), { 
  ssr: false 
})
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { 
  ArrowRight, 
  Star, 
  Zap, 
  Crown, 
  Trophy,
  Users,
  TrendingUp,
  Shield,
  Clock,
  CheckCircle,
  Upload,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Menu,
  X,
  LogIn,
  UserPlus,
  Settings,
  LogOut,
  Plus,
  Gift,
  Target,
  BarChart3,
  Wallet,
  History
} from 'lucide-react'

const packages = [
  {
    id: 'starter',
    name: 'Starter',
    points: '1,000',
    price: '18',
    popular: false,
    icon: Star,
    features: ['Basic engagement boost', 'Manual delivery', '24/7 support'],
    gradient: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'basic',
    name: 'Basic',
    points: '5,000',
    price: '85',
    popular: true,
    icon: Zap,
    features: ['Enhanced visibility', 'Priority processing', 'Analytics dashboard'],
    gradient: 'from-purple-500 to-pink-500'
  },
  {
    id: 'pro',
    name: 'Pro',
    points: '10,000',
    price: '160',
    popular: false,
    icon: Crown,
    features: ['Professional growth', 'Advanced targeting', 'Custom scheduling'],
    gradient: 'from-amber-500 to-orange-500'
  },
  {
    id: 'elite',
    name: 'Elite',
    points: '25,000',
    price: '380',
    popular: false,
    icon: Trophy,
    features: ['Elite status', 'Premium support', 'Growth optimization'],
    gradient: 'from-emerald-500 to-teal-500'
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    points: '50,000',
    price: '720',
    popular: false,
    icon: Target,
    features: ['Ultimate power', 'VIP treatment', 'Dedicated manager'],
    gradient: 'from-rose-500 to-red-500'
  }
]

const testimonials = [
  {
    name: "Sarah Ahmed",
    role: "Content Creator",
    avatar: "/api/placeholder/40/40",
    rating: 5,
    comment: "PointVault boosted my engagement by 300%! Amazing service and fast delivery."
  },
  {
    name: "Mike Rahman",
    role: "Business Owner", 
    avatar: "/api/placeholder/40/40",
    rating: 5,
    comment: "The best investment for my brand's growth. Professional and reliable."
  },
  {
    name: "Lisa Khan",
    role: "Influencer",
    avatar: "/api/placeholder/40/40", 
    rating: 5,
    comment: "Fast delivery and genuine engagement. Highly recommended!"
  }
]

const stats = [
  { label: 'Points Delivered', value: '10M+', icon: Zap },
  { label: 'Happy Customers', value: '50K+', icon: Users },
  { label: 'Success Rate', value: '99.9%', icon: TrendingUp },
  { label: 'Uptime', value: '99.99%', icon: Shield }
]

function HomePage() {
  const [selectedPackage, setSelectedPackage] = useState(null)
  const [orderDialog, setOrderDialog] = useState(false)
  const [loginDialog, setLoginDialog] = useState(false)
  const [signupDialog, setSignupDialog] = useState(false)
  const [authTab, setAuthTab] = useState('login')
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [userLevel, setUserLevel] = useState(1)
  const [userXP, setUserXP] = useState(250)
  const [menuOpen, setMenuOpen] = useState(false)
  const [orderForm, setOrderForm] = useState({
    socialProfile: '',
    postUrl: '',
    serviceType: '',
    screenshot: null
  })

  // Simulate user login
  const handleLogin = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const email = formData.get('email')
    const password = formData.get('password')
    
    // Mock login
    setUser({
      id: '1',
      name: 'John Doe',
      email: email,
      avatar: '/api/placeholder/40/40',
      balance: 2500,
      level: userLevel,
      xp: userXP
    })
    setLoginDialog(false)
    toast.success('Welcome back! Login successful.')
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const name = formData.get('name')
    const email = formData.get('email')
    
    setUser({
      id: '1',
      name: name,
      email: email,
      avatar: '/api/placeholder/40/40',
      balance: 0,
      level: 1, 
      xp: 0
    })
    setSignupDialog(false)
    toast.success('Account created successfully! Welcome to PointVault.')
  }

  const handleLogout = () => {
    setUser(null)
    toast.success('Logged out successfully')
  }

  const handleOrderSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      toast.error('Please login to place an order')
      return
    }

    const newOrder = {
      id: Date.now().toString(),
      package: selectedPackage,
      status: 'pending',
      createdAt: new Date(),
      progress: 0,
      ...orderForm
    }

    setOrders([...orders, newOrder])
    setOrderDialog(false)
    setOrderForm({ socialProfile: '', postUrl: '', serviceType: '', screenshot: null })
    toast.success('Order placed successfully! Check your dashboard for updates.')
  }

  const Navigation = () => (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-2"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              PointVault
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <a href="#packages" className="hover:text-blue-400 transition-colors">Packages</a>
            <a href="#features" className="hover:text-blue-400 transition-colors">Features</a>
            <a href="#testimonials" className="hover:text-blue-400 transition-colors">Reviews</a>
            
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Wallet className="w-4 h-4" />
                  <span className="text-sm font-medium">{user.balance} pts</span>
                </div>
                <Avatar className="w-8 h-8">
                  <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => setLoginDialog(true)}>
                  <LogIn className="w-4 h-4 mr-2" />
                  Login
                </Button>
                <Button size="sm" onClick={() => setSignupDialog(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden mt-4 pb-4 border-t"
            >
              <div className="flex flex-col space-y-4 mt-4">
                <a href="#packages" className="hover:text-blue-400 transition-colors">Packages</a>
                <a href="#features" className="hover:text-blue-400 transition-colors">Features</a>
                <a href="#testimonials" className="hover:text-blue-400 transition-colors">Reviews</a>
                
                {user ? (
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center space-x-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback>{user.name[0]}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{user.name}</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col space-y-2">
                    <Button variant="ghost" size="sm" onClick={() => setLoginDialog(true)}>
                      <LogIn className="w-4 h-4 mr-2" />
                      Login
                    </Button>
                    <Button size="sm" onClick={() => setSignupDialog(true)}>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )

  const HeroSection = () => (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900/20 to-slate-900">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/5 to-transparent"></div>
      </div>

      {/* Hero Image */}
      <div className="absolute top-20 right-10 w-1/3 h-1/2 opacity-20 hidden lg:block">
        <img 
          src="https://images.unsplash.com/photo-1611162618071-b39a2ec055fb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxzb2NpYWwlMjBtZWRpYSUyMG1hcmtldGluZ3xlbnwwfHx8Ymx1ZXwxNzU4MjAzNDcxfDA&ixlib=rb-4.1.0&q=85"
          alt="Social Media Icons"
          className="w-full h-full object-cover rounded-lg"
        />
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Badge className="mb-4 bg-blue-500/20 text-blue-400 border-blue-500/30">
            🚀 Premium Social Media Growth Platform
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
            Boost Your Social Media
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Engagement Instantly
            </span>
          </h1>
          
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Get premium social media points to increase your likes, followers, and engagement. 
            Trusted by 50K+ creators worldwide.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Zap className="w-5 h-5 mr-2" />
              View Packages
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button variant="outline" size="lg">
              <Eye className="w-5 h-5 mr-2" />
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.8 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                  <stat.icon className="w-6 h-6 text-blue-400" />
                </div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )

  const PackagesSection = () => (
    <section id="packages" className="py-20 bg-gradient-to-b from-background to-slate-900/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Choose Your <span className="text-blue-400">Power Package</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Select the perfect package to boost your social media presence. All packages include fast delivery and 24/7 support.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 max-w-7xl mx-auto">
          {packages.map((pkg, index) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02, rotateY: 2 }}
              className="relative"
            >
              <Card className={`relative overflow-hidden border-2 ${pkg.popular ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-gray-800'} transition-all duration-300 hover:shadow-xl`}>
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 text-xs font-medium rounded-bl-lg">
                    Most Popular
                  </div>
                )}
                
                <CardHeader className="text-center pb-2">
                  <div className={`w-16 h-16 bg-gradient-to-br ${pkg.gradient} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <pkg.icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-xl">{pkg.name}</CardTitle>
                  <CardDescription>Perfect for growth</CardDescription>
                </CardHeader>
                
                <CardContent className="text-center pb-2">
                  <div className="mb-4">
                    <div className="text-3xl font-bold text-blue-400">{pkg.points}</div>
                    <div className="text-sm text-gray-400">Social Points</div>
                  </div>
                  
                  <div className="mb-4">
                    <span className="text-2xl font-bold">{pkg.price}</span>
                    <span className="text-gray-400 ml-1">BDT</span>
                  </div>

                  <ul className="space-y-2 text-sm text-gray-300">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                
                <CardFooter>
                  <Button 
                    className={`w-full ${pkg.popular ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700' : ''}`}
                    onClick={() => {
                      setSelectedPackage(pkg)
                      setOrderDialog(true)
                    }}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Get Started
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )

  const FeaturesSection = () => (
    <section id="features" className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose <span className="text-blue-400">PointVault</span>?
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Experience the power of premium social media growth with our advanced features and reliable service.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Zap,
              title: 'Instant Delivery',
              description: 'Get your points delivered within minutes of order confirmation.',
              gradient: 'from-yellow-500 to-orange-500'
            },
            {
              icon: Shield,
              title: 'Safe & Secure',
              description: 'All transactions are encrypted and your data is completely secure.',
              gradient: 'from-green-500 to-emerald-500'
            },
            {
              icon: Clock,
              title: '24/7 Support',
              description: 'Round-the-clock customer support to help you anytime.',
              gradient: 'from-blue-500 to-cyan-500'
            },
            {
              icon: TrendingUp,
              title: 'Real Growth',
              description: 'Genuine engagement that helps build your authentic audience.',
              gradient: 'from-purple-500 to-pink-500'
            },
            {
              icon: Target,
              title: 'Targeted Reach',
              description: 'Advanced targeting options to reach your ideal audience.',
              gradient: 'from-red-500 to-rose-500'
            },
            {
              icon: BarChart3,
              title: 'Analytics Dashboard',
              description: 'Track your growth with detailed analytics and insights.',
              gradient: 'from-indigo-500 to-purple-500'
            }
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              <Card className="border-gray-800 bg-gradient-to-br from-gray-900/50 to-gray-800/50 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className={`w-12 h-12 bg-gradient-to-br ${feature.gradient} rounded-lg flex items-center justify-center mb-4`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-400">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )

  const TestimonialsSection = () => (
    <section id="testimonials" className="py-20 bg-gradient-to-b from-slate-900/50 to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            What Our <span className="text-blue-400">Customers Say</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Join thousands of satisfied customers who have boosted their social media presence with PointVault.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-gray-800 bg-gradient-to-br from-gray-900/50 to-gray-800/50">
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-gray-400">{testimonial.role}</div>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300">"{testimonial.comment}"</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )

  const UserDashboard = () => {
    if (!user) return null

    return (
      <section className="py-20 bg-gradient-to-b from-background to-slate-900/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-3xl font-bold mb-2">Welcome back, {user.name}!</h2>
            <p className="text-gray-400">Track your orders and manage your account</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="border-gray-800">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Current Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-400">{user.balance.toLocaleString()}</div>
                <p className="text-sm text-gray-400">Social Points</p>
              </CardContent>
            </Card>

            <Card className="border-gray-800">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Current Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2 mb-2">
                  <div className="text-2xl font-bold text-purple-400">Level {user.level}</div>
                  <Trophy className="w-5 h-5 text-yellow-400" />
                </div>
                <Progress value={(user.xp % 1000) / 10} className="h-2" />
                <p className="text-sm text-gray-400 mt-1">{user.xp % 1000}/1000 XP to next level</p>
              </CardContent>
            </Card>

            <Card className="border-gray-800">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-400">Total Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-400">{orders.length}</div>
                <p className="text-sm text-gray-400">Completed: {orders.filter(o => o.status === 'completed').length}</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="orders">Recent Orders</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="orders" className="space-y-4">
              {orders.length === 0 ? (
                <Card className="border-gray-800">
                  <CardContent className="pt-6 text-center">
                    <div className="text-gray-400 mb-4">No orders yet</div>
                    <Button onClick={() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })}>
                      <Plus className="w-4 h-4 mr-2" />
                      Place Your First Order
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                orders.map((order) => (
                  <Card key={order.id} className="border-gray-800">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">{order.package.name} Package</CardTitle>
                        <Badge variant={order.status === 'completed' ? 'default' : order.status === 'processing' ? 'secondary' : 'outline'}>
                          {order.status}
                        </Badge>
                      </div>
                      <CardDescription>
                        Order #{order.id} • {order.createdAt.toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Points:</span>
                          <span>{order.package.points}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Amount:</span>
                          <span>{order.package.price} BDT</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Service:</span>
                          <span>{order.serviceType}</span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Progress:</span>
                            <span>{order.progress}%</span>
                          </div>
                          <Progress value={order.progress} className="h-2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
            
            <TabsContent value="analytics">
              <Card className="border-gray-800">
                <CardHeader>
                  <CardTitle>Growth Analytics</CardTitle>
                  <CardDescription>Track your social media growth over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-gray-400">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Analytics data will appear here once you place orders</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="settings">
              <Card className="border-gray-800">
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>Manage your account preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" defaultValue={user.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" defaultValue={user.email} />
                  </div>
                  <Button>Save Changes</Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <PackagesSection />
      <FeaturesSection />
      <TestimonialsSection />
      {user && <UserDashboard />}

      {/* Login Dialog */}
      <Dialog open={loginDialog} onOpenChange={setLoginDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Welcome Back</DialogTitle>
            <DialogDescription>
              Sign in to your PointVault account to continue
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="your@email.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setLoginDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">Sign In</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Signup Dialog */}
      <Dialog open={signupDialog} onOpenChange={setSignupDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create Account</DialogTitle>
            <DialogDescription>
              Join PointVault and start boosting your social media presence
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" name="name" placeholder="John Doe" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="your@email.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSignupDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Account</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Order Dialog */}
      <Dialog open={orderDialog} onOpenChange={setOrderDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              Order {selectedPackage?.name} Package
            </DialogTitle>
            <DialogDescription>
              {selectedPackage?.points} points for {selectedPackage?.price} BDT
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleOrderSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="socialProfile">Social Media Profile URL</Label>
              <Input 
                id="socialProfile"
                placeholder="https://instagram.com/yourprofile"
                value={orderForm.socialProfile}
                onChange={(e) => setOrderForm({...orderForm, socialProfile: e.target.value})}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postUrl">Post/Content URL (Optional)</Label>
              <Input 
                id="postUrl"
                placeholder="https://instagram.com/p/ABC123"
                value={orderForm.postUrl}
                onChange={(e) => setOrderForm({...orderForm, postUrl: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="serviceType">Service Type</Label>
              <Select value={orderForm.serviceType} onValueChange={(value) => setOrderForm({...orderForm, serviceType: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="likes">Likes</SelectItem>
                  <SelectItem value="followers">Followers</SelectItem>
                  <SelectItem value="comments">Comments</SelectItem>
                  <SelectItem value="shares">Shares</SelectItem>
                  <SelectItem value="views">Views</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="screenshot">Payment Screenshot</Label>
              <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-400 mb-2">Upload payment screenshot</p>
                <Button type="button" variant="outline" size="sm">
                  Choose File
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOrderDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Zap className="w-4 h-4 mr-2" />
                Place Order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="bg-slate-900 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">PointVault</span>
              </div>
              <p className="text-gray-400 text-sm mb-4">
                Premium social media growth platform trusted by thousands of creators worldwide.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Instagram Growth</li>
                <li>Facebook Engagement</li>
                <li>Twitter Boost</li>
                <li>TikTok Views</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Help Center</li>
                <li>Live Chat</li>
                <li>Telegram Support</li>
                <li>24/7 Assistance</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>About Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>Refund Policy</li>
              </ul>
            </div>
          </div>
          <Separator className="my-8" />
          <div className="flex flex-col sm:flex-row justify-between items-center text-sm text-gray-400">
            <p>&copy; 2024 PointVault. All rights reserved.</p>
            <p>Made with ❤️ for creators worldwide</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return <HomePage />
}