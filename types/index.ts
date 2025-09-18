export interface User {
  id: string
  email: string
  name: string
  role: 'student' | 'admin'
  phone?: string
  rollNumber?: string
  department?: string
  batch?: string
  year?: number
  cgpa?: number
}

export interface Hostel {
  id: string
  name: string
  description: string
  location: string
  address: string
  facilities: string[]
  images: string[]
  totalRooms: number
  availableRooms: number
  priceRange: {
    min: number
    max: number
  }
  gender: 'male' | 'female' | 'mixed'
  rating: number
  reviews: number
  rules: string[]
  contact: {
    phone: string
    email: string
    warden: string
  }
}

export interface Room {
  id: string
  hostelId: string
  number: string
  floor: number
  type: 'single' | 'double' | 'triple' | 'quad'
  capacity: number
  price: number
  amenities: string[]
  status: 'available' | 'occupied' | 'maintenance'
  occupants: string[]
  images: string[]
  building?: string // Added building property
  pricePerBed?: number // Added pricePerBed property
  gender?: 'male' | 'female' | 'mixed' // Added gender property
}

export interface Application {
  id: string
  studentId: string
  hostelId: string
  roomPreferences: {
    type: 'single' | 'double' | 'triple' | 'quad' | 'any'
    floor: 'ground' | 'first' | 'second' | 'third' | 'any'
    amenities: string[]
    maxBudget: number
  }
  roommatePreferences: {
    preferred: string[]
    avoid: string[]
  }
  personalInfo: {
    emergencyContact: string
    medicalConditions: string
    specialRequirements: string
  }
  status: 'pending' | 'approved' | 'rejected' | 'allocated'
  appliedAt: string
  processedAt?: string
  allocatedRoom?: string
  adminNotes?: string
}

export interface Review {
  id: string
  studentId: string
  hostelId?: string // Changed to optional
  roomId?: string // Added roomId property
  rating: number
  comment: string
  aspects?: { // Changed to optional
    cleanliness: number
    food: number
    facilities: number
    staff: number
    location: number
  }
  createdAt: string
  isAnonymous: boolean
  amenityRatings?: Record<string, number> // Added amenityRatings property
}

export interface ExchangeRequest {
  id: string
  requesterId: string // Changed from fromStudentId
  targetStudentId: string // Changed from toStudentId
  requesterRoom: string // Changed from fromRoomId
  targetRoom: string // Changed from toRoomId
  reason: string
  status: 'pending' | 'approved' | 'rejected' | 'completed'
  createdAt: string
  adminResponse?: string
}

export interface Student extends User {
  preferences: {
    locationPreference: 'ground' | 'first' | 'second' | 'third' | 'any'
    roomType: 'single' | 'double' | 'triple' | 'quad' | 'any'
    preferredRoommates: string[]
    avoidRoommates: string[]
    amenities: string[]
    budgetRange: {
      min: number
      max: number
    }
    specialRequirements: string
    quietHours: boolean
    studyGroup: boolean
  }
  course?: string
  allocationStatus?: 'pending' | 'allocated' | 'confirmed' | 'rejected'
  createdAt?: string
  allocatedRoom?: string
}

export interface AllocationCriteria {
  cgpaWeighting: number
  preferenceWeighting: number
  genderSeparation: boolean
  batchGrouping: boolean
}
