"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BarChart3, TrendingUp, Users, Building, Star, ArrowRightLeft, PieChart, Calendar } from 'lucide-react'
import { Student, Room, Review, ExchangeRequest } from '@/types'

interface AnalyticsProps {
  students: Student[]
  rooms: Room[]
  reviews: Review[]
  exchangeRequests: ExchangeRequest[]
}

export default function Analytics({
  students,
  rooms,
  reviews,
  exchangeRequests
}: AnalyticsProps) {
  // Allocation statistics
  const allocationStats = {
    totalStudents: students.length,
    allocatedStudents: students.filter(s => s.allocationStatus === 'allocated').length,
    pendingStudents: students.filter(s => s.allocationStatus === 'pending').length,
    confirmedStudents: students.filter(s => s.allocationStatus === 'confirmed').length,
    rejectedStudents: students.filter(s => s.allocationStatus === 'rejected').length
  }

  const allocationRate = allocationStats.totalStudents > 0 ? 
    (allocationStats.allocatedStudents / allocationStats.totalStudents) * 100 : 0

  // Room utilization
  const totalBeds = rooms.reduce((sum, room) => sum + room.capacity, 0)
  const occupiedBeds = rooms.reduce((sum, room) => sum + room.occupants.length, 0)
  const utilizationRate = totalBeds > 0 ? (occupiedBeds / totalBeds) * 100 : 0

  // Revenue analytics
  const currentRevenue = rooms.reduce((sum, room) => 
    sum + (room.occupants.length * room.pricePerBed), 0
  )
  const potentialRevenue = rooms.reduce((sum, room) => 
    sum + (room.capacity * room.pricePerBed), 0
  )
  const revenueEfficiency = potentialRevenue > 0 ? (currentRevenue / potentialRevenue) * 100 : 0

  // Satisfaction metrics
  const averageRating = reviews.length > 0 ? 
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0
  
  const satisfactionRate = reviews.length > 0 ? 
    (reviews.filter(r => r.rating >= 4).length / reviews.length) * 100 : 0

  // Gender distribution
  const genderStats = {
    male: students.filter(s => s.gender === 'male').length,
    female: students.filter(s => s.gender === 'female').length
  }

  // Batch distribution
  const batchStats = students.reduce((acc, student) => {
    acc[student.batch] = (acc[student.batch] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Room type distribution
  const roomTypeStats = rooms.reduce((acc, room) => {
    acc[room.type] = (acc[room.type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Exchange request analytics
  const exchangeStats = {
    total: exchangeRequests.length,
    pending: exchangeRequests.filter(r => r.status === 'pending').length,
    approved: exchangeRequests.filter(r => r.status === 'approved').length,
    rejected: exchangeRequests.filter(r => r.status === 'rejected').length,
    completed: exchangeRequests.filter(r => r.status === 'completed').length
  }

  // Preference analysis
  const preferenceStats = students.reduce((acc, student) => {
    // Room type preferences
    acc.roomTypes[student.preferences.roomType] = (acc.roomTypes[student.preferences.roomType] || 0) + 1
    
    // Location preferences
    acc.locations[student.preferences.locationPreference] = (acc.locations[student.preferences.locationPreference] || 0) + 1
    
    // Amenity preferences
    student.preferences.amenities.forEach(amenity => {
      acc.amenities[amenity] = (acc.amenities[amenity] || 0) + 1
    })
    
    return acc
  }, {
    roomTypes: {} as Record<string, number>,
    locations: {} as Record<string, number>,
    amenities: {} as Record<string, number>
  })

  // Top amenities
  const topAmenities = Object.entries(preferenceStats.amenities)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Allocation Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allocationRate.toFixed(1)}%</div>
            <Progress value={allocationRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {allocationStats.allocatedStudents} of {allocationStats.totalStudents} students
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Room Utilization</CardTitle>
            <Building className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{utilizationRate.toFixed(1)}%</div>
            <Progress value={utilizationRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {occupiedBeds} of {totalBeds} beds occupied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Efficiency</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{revenueEfficiency.toFixed(1)}%</div>
            <Progress value={revenueEfficiency} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              ₹{currentRevenue.toLocaleString()} of ₹{potentialRevenue.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction Rate</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{satisfactionRate.toFixed(1)}%</div>
            <Progress value={satisfactionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Avg rating: {averageRating.toFixed(1)}/5 ({reviews.length} reviews)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Demographics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Student Demographics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Gender Distribution */}
            <div>
              <h4 className="font-medium mb-2">Gender Distribution</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Male</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{width: `${students.length > 0 ? (genderStats.male / students.length) * 100 : 0}%`}}
                      ></div>
                    </div>
                    <span className="text-sm w-12 text-right">{genderStats.male}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Female</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-pink-600 h-2 rounded-full" 
                        style={{width: `${students.length > 0 ? (genderStats.female / students.length) * 100 : 0}%`}}
                      ></div>
                    </div>
                    <span className="text-sm w-12 text-right">{genderStats.female}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Batch Distribution */}
            <div>
              <h4 className="font-medium mb-2">Batch Distribution</h4>
              <div className="space-y-2">
                {Object.entries(batchStats)
                  .sort(([,a], [,b]) => b - a)
                  .map(([batch, count]) => (
                    <div key={batch} className="flex justify-between items-center">
                      <span className="text-sm">{batch}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{width: `${students.length > 0 ? (count / students.length) * 100 : 0}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Room Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Room Type Distribution */}
            <div>
              <h4 className="font-medium mb-2">Room Type Distribution</h4>
              <div className="space-y-2">
                {Object.entries(roomTypeStats).map(([type, count]) => (
                  <div key={type} className="flex justify-between items-center">
                    <span className="text-sm capitalize">{type}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-orange-600 h-2 rounded-full" 
                          style={{width: `${rooms.length > 0 ? (count / rooms.length) * 100 : 0}%`}}
                        ></div>
                      </div>
                      <span className="text-sm w-8 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Occupancy by Room Type */}
            <div>
              <h4 className="font-medium mb-2">Occupancy by Room Type</h4>
              <div className="space-y-2">
                {Object.entries(roomTypeStats).map(([type, count]) => {
                  const typeRooms = rooms.filter(r => r.type === type)
                  const totalCapacity = typeRooms.reduce((sum, r) => sum + r.capacity, 0)
                  const currentOccupancy = typeRooms.reduce((sum, r) => sum + r.occupants.length, 0)
                  const occupancyRate = totalCapacity > 0 ? (currentOccupancy / totalCapacity) * 100 : 0
                  
                  return (
                    <div key={type} className="flex justify-between items-center">
                      <span className="text-sm capitalize">{type}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{width: `${occupancyRate}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-16 text-right">{occupancyRate.toFixed(0)}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preference Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Student Preferences
            </CardTitle>
            <CardDescription>
              Analysis of student room and amenity preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Room Type Preferences */}
            <div>
              <h4 className="font-medium mb-2">Room Type Preferences</h4>
              <div className="space-y-2">
                {Object.entries(preferenceStats.roomTypes)
                  .sort(([,a], [,b]) => b - a)
                  .map(([type, count]) => (
                    <div key={type} className="flex justify-between items-center">
                      <span className="text-sm capitalize">{type}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{width: `${students.length > 0 ? (count / students.length) * 100 : 0}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* Location Preferences */}
            <div>
              <h4 className="font-medium mb-2">Floor Preferences</h4>
              <div className="space-y-2">
                {Object.entries(preferenceStats.locations)
                  .sort(([,a], [,b]) => b - a)
                  .map(([location, count]) => (
                    <div key={location} className="flex justify-between items-center">
                      <span className="text-sm capitalize">{location}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full" 
                            style={{width: `${students.length > 0 ? (count / students.length) * 100 : 0}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* Top Amenities */}
            <div>
              <h4 className="font-medium mb-2">Most Requested Amenities</h4>
              <div className="space-y-2">
                {topAmenities.map(([amenity, count]) => (
                  <div key={amenity} className="flex justify-between items-center">
                    <span className="text-sm">{amenity}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-teal-600 h-2 rounded-full" 
                          style={{width: `${students.length > 0 ? (count / students.length) * 100 : 0}%`}}
                        ></div>
                      </div>
                      <span className="text-sm w-8 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              Exchange Analytics
            </CardTitle>
            <CardDescription>
              Room exchange request trends and patterns
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Exchange Request Status */}
            <div>
              <h4 className="font-medium mb-2">Exchange Request Status</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{exchangeStats.pending}</div>
                  <div className="text-xs text-yellow-600">Pending</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{exchangeStats.approved}</div>
                  <div className="text-xs text-green-600">Approved</div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{exchangeStats.rejected}</div>
                  <div className="text-xs text-red-600">Rejected</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{exchangeStats.completed}</div>
                  <div className="text-xs text-blue-600">Completed</div>
                </div>
              </div>
            </div>

            {/* Success Rate */}
            <div>
              <h4 className="font-medium mb-2">Exchange Success Rate</h4>
              <div className="space-y-2">
                {(() => {
                  const processedRequests = exchangeStats.total - exchangeStats.pending
                  const successRate = processedRequests > 0 ? 
                    ((exchangeStats.approved + exchangeStats.completed) / processedRequests) * 100 : 0
                  
                  return (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Success Rate</span>
                        <span className="text-sm font-medium">{successRate.toFixed(1)}%</span>
                      </div>
                      <Progress value={successRate} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        {exchangeStats.approved + exchangeStats.completed} successful out of {processedRequests} processed
                      </p>
                    </>
                  )
                })()}
              </div>
            </div>

            {/* Average Processing Time */}
            <div>
              <h4 className="font-medium mb-2">Exchange Activity</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Requests:</span>
                  <span className="font-medium">{exchangeStats.total}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Users:</span>
                  <span className="font-medium">
                    {new Set(exchangeRequests.map(r => r.requesterId)).size}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Most Active Month:</span>
                  <span className="font-medium">Current</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Allocation Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Allocation Status Overview
          </CardTitle>
          <CardDescription>
            Detailed breakdown of student allocation statuses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {allocationStats.allocatedStudents}
              </div>
              <div className="text-sm font-medium mb-1">Allocated</div>
              <div className="text-xs text-muted-foreground">
                {allocationStats.totalStudents > 0 ? 
                  ((allocationStats.allocatedStudents / allocationStats.totalStudents) * 100).toFixed(1) : 0}% of total
              </div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {allocationStats.pendingStudents}
              </div>
              <div className="text-sm font-medium mb-1">Pending</div>
              <div className="text-xs text-muted-foreground">
                {allocationStats.totalStudents > 0 ? 
                  ((allocationStats.pendingStudents / allocationStats.totalStudents) * 100).toFixed(1) : 0}% of total
              </div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {allocationStats.confirmedStudents}
              </div>
              <div className="text-sm font-medium mb-1">Confirmed</div>
              <div className="text-xs text-muted-foreground">
                {allocationStats.totalStudents > 0 ? 
                  ((allocationStats.confirmedStudents / allocationStats.totalStudents) * 100).toFixed(1) : 0}% of total
              </div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-red-600 mb-2">
                {allocationStats.rejectedStudents}
              </div>
              <div className="text-sm font-medium mb-1">Rejected</div>
              <div className="text-xs text-muted-foreground">
                {allocationStats.totalStudents > 0 ? 
                  ((allocationStats.rejectedStudents / allocationStats.totalStudents) * 100).toFixed(1) : 0}% of total
              </div>
            </div>
          </div>
          
          <div className="mt-6">
            <h4 className="font-medium mb-3">Allocation Progress</h4>
            <Progress value={allocationRate} className="h-3" />
            <div className="flex justify-between text-sm text-muted-foreground mt-2">
              <span>0%</span>
              <span className="font-medium">{allocationRate.toFixed(1)}% Complete</span>
              <span>100%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
          <CardDescription>
            Key insights and recommendations for optimization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Strengths</h4>
              <div className="space-y-2">
                {allocationRate >= 80 && (
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="h-2 w-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm">High allocation success rate</span>
                  </div>
                )}
                {utilizationRate >= 75 && (
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="h-2 w-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm">Good room utilization</span>
                  </div>
                )}
                {averageRating >= 4.0 && (
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="h-2 w-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm">High student satisfaction</span>
                  </div>
                )}
                {exchangeStats.total > 0 && ((exchangeStats.approved + exchangeStats.completed) / Math.max(exchangeStats.total - exchangeStats.pending, 1)) >= 0.7 && (
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="h-2 w-2 bg-green-600 rounded-full"></div>
                    <span className="text-sm">Efficient exchange processing</span>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Areas for Improvement</h4>
              <div className="space-y-2">
                {allocationRate < 80 && (
                  <div className="flex items-center gap-2 text-yellow-600">
                    <div className="h-2 w-2 bg-yellow-600 rounded-full"></div>
                    <span className="text-sm">Increase allocation efficiency</span>
                  </div>
                )}
                {utilizationRate < 75 && (
                  <div className="flex items-center gap-2 text-yellow-600">
                    <div className="h-2 w-2 bg-yellow-600 rounded-full"></div>
                    <span className="text-sm">Optimize room utilization</span>
                  </div>
                )}
                {averageRating < 4.0 && reviews.length > 0 && (
                  <div className="flex items-center gap-2 text-yellow-600">
                    <div className="h-2 w-2 bg-yellow-600 rounded-full"></div>
                    <span className="text-sm">Address satisfaction concerns</span>
                  </div>
                )}
                {exchangeStats.pending > 5 && (
                  <div className="flex items-center gap-2 text-yellow-600">
                    <div className="h-2 w-2 bg-yellow-600 rounded-full"></div>
                    <span className="text-sm">Reduce exchange request backlog</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
