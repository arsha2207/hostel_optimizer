import { Student, Room, AllocationCriteria } from '@/types'

export class AllocationEngine {
  private students: Student[]
  private rooms: Room[]
  private criteria: AllocationCriteria

  constructor(students: Student[], rooms: Room[], criteria: AllocationCriteria) {
    this.students = students
    this.rooms = rooms
    this.criteria = criteria
  }

  generateOptimalAllocation(): Map<string, string> {
    const allocation = new Map<string, string>()
    const availableRooms = [...this.rooms.filter(room => 
      room.status === 'available' && room.occupants.length < room.capacity
    )]
    
    // Sort students by priority (CGPA, preferences, etc.)
    const sortedStudents = this.prioritizeStudents()
    
    // Group by gender first if gender separation is enabled
    const maleStudents = sortedStudents.filter(s => s.gender === 'male')
    const femaleStudents = sortedStudents.filter(s => s.gender === 'female')
    
    if (this.criteria.genderSeparation) {
      this.allocateByGender(maleStudents, availableRooms.filter(r => r.gender === 'male' || r.gender === 'mixed'), allocation)
      this.allocateByGender(femaleStudents, availableRooms.filter(r => r.gender === 'female' || r.gender === 'mixed'), allocation)
    } else {
      this.allocateStudents(sortedStudents, availableRooms, allocation)
    }

    return allocation
  }

  private prioritizeStudents(): Student[] {
    return this.students
      .filter(s => s.allocationStatus === 'pending')
      .sort((a, b) => {
        // Priority factors
        const cgpaScore = (a.cgpa || 0) * this.criteria.cgpaWeighting
        const cgpaScoreB = (b.cgpa || 0) * this.criteria.cgpaWeighting
        
        // Preference completeness score
        const prefScoreA = this.calculatePreferenceScore(a) * this.criteria.preferenceWeighting
        const prefScoreB = this.calculatePreferenceScore(b) * this.criteria.preferenceWeighting
        
        return (cgpaScoreB + prefScoreB) - (cgpaScore + prefScoreA)
      })
  }

  private calculatePreferenceScore(student: Student): number {
    const prefs = student.preferences
    let score = 0
    
    // Complete profile bonus
    if (prefs.locationPreference !== 'any') score += 2
    if (prefs.roomType !== 'any') score += 2
    if (prefs.preferredRoommates.length > 0) score += 3
    if (prefs.amenities.length > 0) score += 1
    if (prefs.specialRequirements) score += 1
    
    return score
  }

  private allocateByGender(students: Student[], rooms: Room[], allocation: Map<string, string>) {
    // Group by batch if batch grouping is enabled
    if (this.criteria.batchGrouping) {
      const batchGroups = this.groupByBatch(students)
      for (const [batch, batchStudents] of batchGroups) {
        this.allocateStudents(batchStudents, rooms, allocation)
      }
    } else {
      this.allocateStudents(students, rooms, allocation)
    }
  }

  private groupByBatch(students: Student[]): Map<string, Student[]> {
    const groups = new Map<string, Student[]>()
    
    students.forEach(student => {
      const batch = student.batch
      if (!groups.has(batch)) {
        groups.set(batch, [])
      }
      groups.get(batch)!.push(student)
    })
    
    return groups
  }

  private allocateStudents(students: Student[], rooms: Room[], allocation: Map<string, string>) {
    for (const student of students) {
      if (allocation.has(student.id)) continue
      
      const suitableRooms = this.findSuitableRooms(student, rooms)
      if (suitableRooms.length === 0) continue
      
      // Handle roommate preferences
      const roommateRoom = this.findRoommateRoom(student, allocation, rooms)
      if (roommateRoom) {
        allocation.set(student.id, roommateRoom.id)
        this.updateRoomOccupancy(roommateRoom, student)
        continue
      }
      
      // Allocate to best matching room
      const bestRoom = suitableRooms[0]
      allocation.set(student.id, bestRoom.id)
      this.updateRoomOccupancy(bestRoom, student)
    }
  }

  private findSuitableRooms(student: Student, rooms: Room[]): Room[] {
    return rooms
      .filter(room => {
        // Basic availability check
        if (room.occupants.length >= room.capacity) return false
        
        // Gender check
        if (room.gender !== 'mixed' && room.gender !== student.gender) return false
        
        // Avoid roommates check
        const hasAvoidedRoommate = room.occupants.some(occupant => 
          student.preferences.avoidRoommates.includes(occupant.id)
        )
        if (hasAvoidedRoommate) return false
        
        // Budget check
        if (room.pricePerBed < student.preferences.budgetRange.min || 
            room.pricePerBed > student.preferences.budgetRange.max) return false
        
        // Room type preference
        if (student.preferences.roomType !== 'any' && 
            room.type !== student.preferences.roomType) return false
        
        // Location preference
        if (student.preferences.locationPreference !== 'any') {
          const floorMap: Record<string, number> = {
            'ground': 0, 'first': 1, 'second': 2, 'third': 3
          }
          if (room.floor !== floorMap[student.preferences.locationPreference]) return false
        }
        
        return true
      })
      .map(room => ({
        room,
        score: this.calculateRoomScore(student, room)
      }))
      .sort((a, b) => b.score - a.score)
      .map(item => item.room)
  }

  private calculateRoomScore(student: Student, room: Room): number {
    let score = 0
    
    // Amenity matching
    const matchingAmenities = room.amenities.filter(amenity => 
      student.preferences.amenities.includes(amenity)
    )
    score += matchingAmenities.length * 10
    
    // Price preference (lower price = higher score for budget-conscious)
    const priceScore = (student.preferences.budgetRange.max - room.pricePerBed) / 1000
    score += Math.max(0, priceScore)
    
    // Occupancy preference (some students prefer partially filled rooms)
    if (room.occupants.length > 0 && room.occupants.length < room.capacity) {
      score += 5 // Social interaction bonus
    }
    
    // Same batch bonus
    if (this.criteria.batchGrouping) {
      const sameBatchCount = room.occupants.filter(o => o.batch === student.batch).length
      score += sameBatchCount * 3
    }
    
    return score
  }

  private findRoommateRoom(student: Student, allocation: Map<string, string>, rooms: Room[]): Room | null {
    for (const preferredRoommateId of student.preferences.preferredRoommates) {
      const roommateRoomId = allocation.get(preferredRoommateId)
      if (roommateRoomId) {
        const room = rooms.find(r => r.id === roommateRoomId)
        if (room && room.occupants.length < room.capacity) {
          return room
        }
      }
    }
    return null
  }

  private updateRoomOccupancy(room: Room, student: Student) {
    room.occupants.push(student)
    if (room.occupants.length >= room.capacity) {
      room.status = 'occupied'
    }
  }
}
