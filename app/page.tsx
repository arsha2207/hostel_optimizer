"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import { User, LogIn, GraduationCap, Shield } from 'lucide-react'
import { AuthService } from '@/lib/auth'
import { User as UserType } from '@/types'

// Import components
import StudentDashboard from '@/components/student-dashboard'
import AdminDashboard from '@/components/admin-dashboard'

export default function HostelAllocationSystem() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
    role: 'student' as 'student' | 'admin'
  })
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  useEffect(() => {
    // Check if user is already logged in
    const user = AuthService.getCurrentUser()
    setCurrentUser(user)
    setIsLoading(false)
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoggingIn(true)

    try {
      const user = await AuthService.login(loginForm.email, loginForm.password, loginForm.role)
      setCurrentUser(user)
      toast({
        title: "Login Successful",
        description: `Welcome ${user.name}!`
      })
    } catch (error) {
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive"
      })
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleLogout = () => {
    AuthService.logout()
    setCurrentUser(null)
    setLoginForm({ email: '', password: '', role: 'student' })
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out"
    })
  }

  const fillDemoCredentials = (role: 'student' | 'admin') => {
    if (role === 'admin') {
      setLoginForm({
        email: 'admin@hostel.com',
        password: 'admin123',
        role: 'admin'
      })
    } else {
      setLoginForm({
        email: 'student@example.com',
        password: 'student123',
        role: 'student'
      })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Show login page if not authenticated
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Hostel Management</h1>
            <p className="text-gray-600 mt-2">Smart room allocation system</p>
          </div>

          {/* Login Form */}
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <LogIn className="h-5 w-5" />
                Login to Continue
              </CardTitle>
              <CardDescription>
                Choose your role and enter your credentials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Role Selection */}
                <div className="grid grid-cols-2 gap-2 mb-6">
                  <Button
                    type="button"
                    variant={loginForm.role === 'student' ? 'default' : 'outline'}
                    onClick={() => setLoginForm(prev => ({ ...prev, role: 'student' }))}
                    className="flex items-center gap-2"
                  >
                    <User className="h-4 w-4" />
                    Student
                  </Button>
                  <Button
                    type="button"
                    variant={loginForm.role === 'admin' ? 'default' : 'outline'}
                    onClick={() => setLoginForm(prev => ({ ...prev, role: 'admin' }))}
                    className="flex items-center gap-2"
                  >
                    <Shield className="h-4 w-4" />
                    Admin
                  </Button>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                    required
                  />
                </div>

                {/* Login Button */}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Logging in...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4 mr-2" />
                      Login as {loginForm.role}
                    </>
                  )}
                </Button>
              </form>

              {/* Demo Credentials */}
              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-gray-600 text-center mb-3">Demo Credentials:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials('student')}
                    className="text-xs"
                  >
                    Student Demo
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials('admin')}
                    className="text-xs"
                  >
                    Admin Demo
                  </Button>
                </div>
                <div className="text-xs text-gray-500 mt-2 space-y-1">
                  <p><strong>Student:</strong> student@example.com / student123</p>
                  <p><strong>Admin:</strong> admin@hostel.com / admin123</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Show appropriate dashboard based on user role
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Hostel Management</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
                <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                {currentUser.role === 'admin' ? (
                  <Shield className="h-4 w-4 text-blue-600" />
                ) : (
                  <User className="h-4 w-4 text-blue-600" />
                )}
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentUser.role === 'student' ? (
          <StudentDashboard user={currentUser} />
        ) : (
          <AdminDashboard user={currentUser} />
        )}
      </main>
    </div>
  )
}
