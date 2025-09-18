"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import { User, MapPin, Users, Wrench, DollarSign, FileText, Check, X } from 'lucide-react'
import { Student, Room } from '@/types'

interface StudentPortalProps {
  currentUser: Student | null
  students: Student[]
  rooms: Room[]
  onUpdateStudent: (student: Student) => void
}

export default function StudentPortal({ 
  currentUser, 
  students, 
  rooms, 
  onUpdateStudent 
}: StudentPortalProps) {
  const [editingPreferences, setEditingPreferences] = useState(false)
  const [formData, setFormData] = useState(currentUser?.preferences || {
    locationPreference: 'any',
    roomType: 'any',
    preferredRoommates: [],
    avoidRoommates: [],
    amenities: [],
    budgetRange: { min: 5000, max: 15000 },
    specialRequirements: '',
    quietHours: false,
    studyGroup: false
  })

  const availableAmenities = [
    'WiFi', 'AC', 'Attached Bathroom', 'Study Table', 'Wardrobe', 
    'Balcony', 'Mini Fridge', 'TV', 'Microwave', 'Laundry'
  ]

  const availableStudents = students.filter(s => 
    s.id !== currentUser?.id && 
    s.gender === currentUser?.gender &&
    s.batch === currentUser?.batch
  )

  const handleSavePreferences = () => {
    if (!currentUser) return

    const updatedStudent: Student = {
      ...currentUser,
      preferences: formData
    }

    onUpdateStudent(updatedStudent)
    setEditingPreferences(false)
    toast({
      title: "Preferences Updated",
      description: "Your room preferences have been saved successfully"
    })
  }

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleRoommateAdd = (studentId: string, type: 'preferred' | 'avoid') => {
    setFormData(prev => ({
      ...prev,
      [type === 'preferred' ? 'preferredRoommates' : 'avoidRoommates']: [
        ...prev[type === 'preferred' ? 'preferredRoommates' : 'avoidRoommates'],
        studentId
      ]
    }))
  }

  const handleRoommateRemove = (studentId: string, type: 'preferred' | 'avoid') => {
    setFormData(prev => ({
      ...prev,
      [type === 'preferred' ? 'preferredRoommates' : 'avoidRoommates']: 
        prev[type === 'preferred' ? 'preferredRoommates' : 'avoidRoommates']
          .filter(id => id !== studentId)
    }))
  }

  const getAllocatedRoom = () => {
    if (!currentUser?.allocatedRoom) return null
    return rooms.find(r => r.id === currentUser.allocatedRoom)
  }

  const allocatedRoom = getAllocatedRoom()

  if (!currentUser) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">Please log in to access the student portal</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Student Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <CardTitle>{currentUser.name}</CardTitle>
              <CardDescription>
                {currentUser.rollNumber} • {currentUser.course} • {currentUser.department}
              </CardDescription>
            </div>
            <div className="ml-auto">
              <Badge variant={
                currentUser.allocationStatus === 'allocated' ? 'default' :
                currentUser.allocationStatus === 'pending' ? 'secondary' :
                currentUser.allocationStatus === 'confirmed' ? 'default' : 'destructive'
              }>
                {currentUser.allocationStatus}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-medium">Batch</p>
              <p className="text-muted-foreground">{currentUser.batch}</p>
            </div>
            <div>
              <p className="font-medium">Year</p>
              <p className="text-muted-foreground">Year {currentUser.year}</p>
            </div>
            <div>
              <p className="font-medium">CGPA</p>
              <p className="text-muted-foreground">{currentUser.cgpa || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Allocation */}
      {allocatedRoom && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-600" />
              Current Room Allocation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">Room Details</h4>
                <div className="space-y-1 text-sm">
                  <p><strong>Room:</strong> {allocatedRoom.number}</p>
                  <p><strong>Building:</strong> {allocatedRoom.building}</p>
                  <p><strong>Floor:</strong> {allocatedRoom.floor}</p>
                  <p><strong>Type:</strong> {allocatedRoom.type}</p>
                  <p><strong>Price:</strong> ₹{allocatedRoom.pricePerBed}/month</p>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Amenities</h4>
                <div className="flex flex-wrap gap-1">
                  {allocatedRoom.amenities.map(amenity => (
                    <Badge key={amenity} variant="outline" className="text-xs">
                      {amenity}
                    </Badge>
                  ))}
                </div>
                
                {allocatedRoom.occupants.length > 1 && (
                  <div className="mt-3">
                    <h4 className="font-medium mb-2">Roommates</h4>
                    <div className="space-y-1">
                      {allocatedRoom.occupants
                        .filter(o => o.id !== currentUser.id)
                        .map(roommate => (
                          <p key={roommate.id} className="text-sm">
                            {roommate.name} ({roommate.rollNumber})
                          </p>
                        ))
                      }
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="preferences" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="preferences">Room Preferences</TabsTrigger>
          <TabsTrigger value="status">Application Status</TabsTrigger>
        </TabsList>

        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Room Preferences</CardTitle>
                  <CardDescription>
                    Set your preferences for optimal room allocation
                  </CardDescription>
                </div>
                <Button
                  onClick={() => setEditingPreferences(!editingPreferences)}
                  variant={editingPreferences ? "outline" : "default"}
                >
                  {editingPreferences ? "Cancel" : "Edit Preferences"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                {/* Location Preference */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Floor Preference
                  </Label>
                  {editingPreferences ? (
                    <Select
                      value={formData.locationPreference}
                      onValueChange={(value: any) => setFormData(prev => ({
                        ...prev,
                        locationPreference: value
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Floor</SelectItem>
                        <SelectItem value="ground">Ground Floor</SelectItem>
                        <SelectItem value="first">First Floor</SelectItem>
                        <SelectItem value="second">Second Floor</SelectItem>
                        <SelectItem value="third">Third Floor</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm text-muted-foreground capitalize">
                      {currentUser.preferences.locationPreference} floor
                    </p>
                  )}
                </div>

                {/* Room Type */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Room Type
                  </Label>
                  {editingPreferences ? (
                    <Select
                      value={formData.roomType}
                      onValueChange={(value: any) => setFormData(prev => ({
                        ...prev,
                        roomType: value
                      }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Type</SelectItem>
                        <SelectItem value="single">Single</SelectItem>
                        <SelectItem value="double">Double</SelectItem>
                        <SelectItem value="triple">Triple</SelectItem>
                        <SelectItem value="quad">Quad</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm text-muted-foreground capitalize">
                      {currentUser.preferences.roomType}
                    </p>
                  )}
                </div>

                {/* Budget Range */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Budget Range
                  </Label>
                  {editingPreferences ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="min-budget">Min (₹)</Label>
                        <Input
                          id="min-budget"
                          type="number"
                          value={formData.budgetRange.min}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            budgetRange: {
                              ...prev.budgetRange,
                              min: parseInt(e.target.value)
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="max-budget">Max (₹)</Label>
                        <Input
                          id="max-budget"
                          type="number"
                          value={formData.budgetRange.max}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            budgetRange: {
                              ...prev.budgetRange,
                              max: parseInt(e.target.value)
                            }
                          }))}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      ₹{currentUser.preferences.budgetRange.min} - ₹{currentUser.preferences.budgetRange.max}
                    </p>
                  )}
                </div>

                {/* Amenities */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Wrench className="h-4 w-4" />
                    Preferred Amenities
                  </Label>
                  {editingPreferences ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {availableAmenities.map((amenity) => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox
                            id={amenity}
                            checked={formData.amenities.includes(amenity)}
                            onCheckedChange={() => handleAmenityToggle(amenity)}
                          />
                          <Label htmlFor={amenity} className="text-sm">
                            {amenity}
                          </Label>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {currentUser.preferences.amenities.map((amenity) => (
                        <Badge key={amenity} variant="outline">
                          {amenity}
                        </Badge>
                      ))}
                      {currentUser.preferences.amenities.length === 0 && (
                        <p className="text-sm text-muted-foreground">None selected</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Roommate Preferences */}
                <div className="space-y-4">
                  <Label className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Roommate Preferences
                  </Label>
                  
                  {editingPreferences ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Preferred Roommates</h4>
                        <div className="space-y-2">
                          {availableStudents.map((student) => (
                            <div key={student.id} className="flex items-center justify-between p-2 border rounded">
                              <div>
                                <p className="text-sm font-medium">{student.name}</p>
                                <p className="text-xs text-muted-foreground">{student.rollNumber}</p>
                              </div>
                              {formData.preferredRoommates.includes(student.id) ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRoommateRemove(student.id, 'preferred')}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => handleRoommateAdd(student.id, 'preferred')}
                                  disabled={formData.avoidRoommates.includes(student.id)}
                                >
                                  Add
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Avoid Roommates</h4>
                        <div className="space-y-2">
                          {availableStudents.map((student) => (
                            <div key={student.id} className="flex items-center justify-between p-2 border rounded">
                              <div>
                                <p className="text-sm font-medium">{student.name}</p>
                                <p className="text-xs text-muted-foreground">{student.rollNumber}</p>
                              </div>
                              {formData.avoidRoommates.includes(student.id) ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRoommateRemove(student.id, 'avoid')}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleRoommateAdd(student.id, 'avoid')}
                                  disabled={formData.preferredRoommates.includes(student.id)}
                                >
                                  Avoid
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Preferred Roommates</h4>
                        <div className="space-y-1">
                          {currentUser.preferences.preferredRoommates.map((id) => {
                            const student = students.find(s => s.id === id)
                            return student ? (
                              <p key={id} className="text-sm">
                                {student.name} ({student.rollNumber})
                              </p>
                            ) : null
                          })}
                          {currentUser.preferences.preferredRoommates.length === 0 && (
                            <p className="text-sm text-muted-foreground">None selected</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Avoid Roommates</h4>
                        <div className="space-y-1">
                          {currentUser.preferences.avoidRoommates.map((id) => {
                            const student = students.find(s => s.id === id)
                            return student ? (
                              <p key={id} className="text-sm">
                                {student.name} ({student.rollNumber})
                              </p>
                            ) : null
                          })}
                          {currentUser.preferences.avoidRoommates.length === 0 && (
                            <p className="text-sm text-muted-foreground">None selected</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Special Requirements */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Special Requirements
                  </Label>
                  {editingPreferences ? (
                    <Textarea
                      placeholder="Any special requirements or preferences..."
                      value={formData.specialRequirements}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        specialRequirements: e.target.value
                      }))}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {currentUser.preferences.specialRequirements || "None specified"}
                    </p>
                  )}
                </div>

                {/* Lifestyle Preferences */}
                <div className="space-y-2">
                  <Label>Lifestyle Preferences</Label>
                  {editingPreferences ? (
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="quietHours"
                          checked={formData.quietHours}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            quietHours: checked as boolean
                          }))}
                        />
                        <Label htmlFor="quietHours">Prefer quiet hours (10 PM - 6 AM)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="studyGroup"
                          checked={formData.studyGroup}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            studyGroup: checked as boolean
                          }))}
                        />
                        <Label htmlFor="studyGroup">Open to study groups</Label>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      {currentUser.preferences.quietHours && (
                        <Badge variant="outline">Quiet Hours</Badge>
                      )}
                      {currentUser.preferences.studyGroup && (
                        <Badge variant="outline">Study Groups</Badge>
                      )}
                      {!currentUser.preferences.quietHours && !currentUser.preferences.studyGroup && (
                        <p className="text-sm text-muted-foreground">None selected</p>
                      )}
                    </div>
                  )}
                </div>

                {editingPreferences && (
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setEditingPreferences(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSavePreferences}>
                      Save Preferences
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status">
          <Card>
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
              <CardDescription>
                Track your room allocation application progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${
                    currentUser.allocationStatus === 'pending' ? 'bg-yellow-500' :
                    currentUser.allocationStatus === 'allocated' ? 'bg-green-500' :
                    currentUser.allocationStatus === 'confirmed' ? 'bg-blue-500' :
                    'bg-red-500'
                  }`} />
                  <div>
                    <p className="font-medium">Current Status: {currentUser.allocationStatus}</p>
                    <p className="text-sm text-muted-foreground">
                      {currentUser.allocationStatus === 'pending' && 'Your application is being processed'}
                      {currentUser.allocationStatus === 'allocated' && 'A room has been allocated to you'}
                      {currentUser.allocationStatus === 'confirmed' && 'You have confirmed your room allocation'}
                      {currentUser.allocationStatus === 'rejected' && 'Your application could not be processed'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Application Timeline</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Application Submitted</span>
                      <span>{new Date(currentUser.createdAt).toLocaleDateString()}</span>
                    </div>
                    {currentUser.allocationStatus === 'allocated' && (
                      <div className="flex justify-between">
                        <span>Room Allocated</span>
                        <span>Today</span>
                      </div>
                    )}
                  </div>
                </div>

                {currentUser.allocationStatus === 'allocated' && !currentUser.allocatedRoom && (
                  <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50">
                    <p className="text-sm">
                      A room has been allocated to you. Please check your email for details and confirm your acceptance.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
