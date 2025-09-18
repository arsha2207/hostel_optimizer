import { User } from '@/types'

// Mock authentication - in real app, use proper auth service
export class AuthService {
  private static currentUser: User | null = null

  static async login(email: string, password: string, role: 'student' | 'admin'): Promise<User> {
    // Mock login logic
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    if (role === 'admin' && email === 'admin@hostel.com' && password === 'admin123') {
      const user: User = {
        id: 'admin-1',
        email: 'admin@hostel.com',
        name: 'Admin User',
        role: 'admin'
      }
      this.currentUser = user
      localStorage.setItem('currentUser', JSON.stringify(user))
      return user
    }
    
    if (role === 'student' && email === 'student@example.com' && password === 'student123') {
      const user: User = {
        id: 'student-1',
        email: 'student@example.com',
        name: 'John Doe',
        role: 'student',
        phone: '+91 9876543210',
        rollNumber: 'CS21001',
        department: 'Computer Science',
        batch: '2021-2025',
        year: 3,
        cgpa: 8.5
      }
      this.currentUser = user
      localStorage.setItem('currentUser', JSON.stringify(user))
      return user
    }
    
    throw new Error('Invalid credentials')
  }

  static logout() {
    this.currentUser = null
    localStorage.removeItem('currentUser')
  }

  static getCurrentUser(): User | null {
    if (this.currentUser) return this.currentUser
    
    const stored = localStorage.getItem('currentUser')
    if (stored) {
      this.currentUser = JSON.parse(stored)
      return this.currentUser
    }
    
    return null
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  }
}
