import { Hostel, Room, Application, Review } from '@/types'

export const hostels: Hostel[] = [
  {
    id: 'hostel-1',
    name: 'Sunrise Boys Hostel',
    description: 'Modern hostel with excellent facilities for male students',
    location: 'North Campus',
    address: '123 University Road, Campus Area',
    facilities: ['WiFi', 'Laundry', 'Mess', 'Gym', 'Study Hall', 'Recreation Room', 'Security'],
    images: ['/hostel-exterior.jpg', '/hostel-room.jpg', '/hostel-mess.jpg'],
    totalRooms: 120,
    availableRooms: 45,
    priceRange: { min: 8000, max: 15000 },
    gender: 'male',
    rating: 4.2,
    reviews: 156,
    rules: [
      'No smoking or alcohol',
      'Visitors allowed till 8 PM',
      'Maintain cleanliness',
      'No loud music after 10 PM'
    ],
    contact: {
      phone: '+91 9876543210',
      email: 'sunrise@hostel.edu',
      warden: 'Mr. Rajesh Kumar'
    }
  },
  {
    id: 'hostel-2',
    name: 'Moonlight Girls Hostel',
    description: 'Safe and comfortable accommodation for female students',
    location: 'South Campus',
    address: '456 College Street, University Town',
    facilities: ['WiFi', 'Laundry', 'Mess', 'Library', 'Common Room', 'Medical Room', '24/7 Security'],
    images: ['/girls-hostel.jpg', '/hostel-common-room.jpg', '/hostel-study.jpg'],
    totalRooms: 100,
    availableRooms: 32,
    priceRange: { min: 9000, max: 16000 },
    gender: 'female',
    rating: 4.5,
    reviews: 203,
    rules: [
      'No male visitors in rooms',
      'Curfew at 10 PM',
      'ID card mandatory',
      'No outside food in mess area'
    ],
    contact: {
      phone: '+91 9876543211',
      email: 'moonlight@hostel.edu',
      warden: 'Mrs. Priya Sharma'
    }
  },
  {
    id: 'hostel-3',
    name: 'Unity Mixed Hostel',
    description: 'Co-ed hostel with separate wings for boys and girls',
    location: 'Central Campus',
    address: '789 Main Campus Road, University',
    facilities: ['WiFi', 'Laundry', 'Cafeteria', 'Sports Complex', 'Study Rooms', 'Parking'],
    images: ['/mixed-hostel.jpg', '/hostel-cafeteria.jpg', '/hostel-sports.jpg'],
    totalRooms: 200,
    availableRooms: 78,
    priceRange: { min: 7000, max: 18000 },
    gender: 'mixed',
    rating: 4.0,
    reviews: 89,
    rules: [
      'Separate timings for common areas',
      'No inter-wing visits after 9 PM',
      'Maintain discipline',
      'Follow hostel timings'
    ],
    contact: {
      phone: '+91 9876543212',
      email: 'unity@hostel.edu',
      warden: 'Dr. Amit Patel'
    }
  }
]

export const rooms: Room[] = [
  // Sunrise Boys Hostel Rooms
  {
    id: 'room-1',
    hostelId: 'hostel-1',
    number: '101',
    floor: 1,
    type: 'double',
    capacity: 2,
    price: 10000,
    amenities: ['AC', 'WiFi', 'Study Table', 'Wardrobe', 'Attached Bathroom'],
    status: 'available',
    occupants: [],
    images: ['/room-double.jpg']
  },
  {
    id: 'room-2',
    hostelId: 'hostel-1',
    number: '102',
    floor: 1,
    type: 'triple',
    capacity: 3,
    price: 8500,
    amenities: ['Fan', 'WiFi', 'Study Table', 'Wardrobe', 'Common Bathroom'],
    status: 'available',
    occupants: [],
    images: ['/room-triple.jpg']
  },
  // Moonlight Girls Hostel Rooms
  {
    id: 'room-3',
    hostelId: 'hostel-2',
    number: '201',
    floor: 2,
    type: 'single',
    capacity: 1,
    price: 15000,
    amenities: ['AC', 'WiFi', 'Study Table', 'Wardrobe', 'Attached Bathroom', 'Balcony'],
    status: 'available',
    occupants: [],
    images: ['/room-single.jpg']
  },
  {
    id: 'room-4',
    hostelId: 'hostel-2',
    number: '202',
    floor: 2,
    type: 'double',
    capacity: 2,
    price: 12000,
    amenities: ['AC', 'WiFi', 'Study Table', 'Wardrobe', 'Attached Bathroom'],
    status: 'occupied',
    occupants: ['student-2', 'student-3'],
    images: ['/room-double-girls.jpg']
  },
  // Unity Mixed Hostel Rooms
  {
    id: 'room-5',
    hostelId: 'hostel-3',
    number: 'A-301',
    floor: 3,
    type: 'quad',
    capacity: 4,
    price: 7500,
    amenities: ['Fan', 'WiFi', 'Study Table', 'Wardrobe', 'Common Bathroom'],
    status: 'available',
    occupants: ['student-4'],
    images: ['/room-quad.jpg']
  }
]

export const sampleApplications: Application[] = [
  {
    id: 'app-1',
    studentId: 'student-1',
    hostelId: 'hostel-1',
    roomPreferences: {
      type: 'double',
      floor: 'second',
      amenities: ['AC', 'WiFi', 'Study Table'],
      maxBudget: 12000
    },
    roommatePreferences: {
      preferred: [],
      avoid: []
    },
    personalInfo: {
      emergencyContact: '+91 9876543210',
      medicalConditions: 'None',
      specialRequirements: 'Quiet environment for studies'
    },
    status: 'pending',
    appliedAt: '2024-01-15T10:00:00Z'
  }
]

export const sampleReviews: Review[] = [
  {
    id: 'review-1',
    studentId: 'student-2',
    hostelId: 'hostel-1',
    rating: 4,
    comment: 'Good facilities and clean rooms. Food could be better.',
    aspects: {
      cleanliness: 4,
      food: 3,
      facilities: 5,
      staff: 4,
      location: 4
    },
    createdAt: '2024-01-10T15:30:00Z',
    isAnonymous: false
  },
  {
    id: 'review-2',
    studentId: 'student-3',
    hostelId: 'hostel-2',
    rating: 5,
    comment: 'Excellent hostel with great security and facilities.',
    aspects: {
      cleanliness: 5,
      food: 4,
      facilities: 5,
      staff: 5,
      location: 4
    },
    createdAt: '2024-01-08T12:00:00Z',
    isAnonymous: false
  }
]
