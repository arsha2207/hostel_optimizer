"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { MapPin, Star, Users, Wifi, Car, Utensils, Dumbbell, BookOpen, Shield, Phone, Mail, Filter, Search, Eye, FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { User, Hostel, Application, Room } from '@/types'
import { hostels, rooms, sampleApplications } from '@/lib/data'

interface StudentDashboardProps {
  user: User
}

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [filteredHostels, setFilteredHostels] = useState<Hostel[]>(hostels)
  const [applications, setApplications] = useState<Application[]>(sampleApplications)
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null)
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false)
  
  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    location: 'all',
    gender: 'all',
    priceRange: 'all',
    rating: 'all',
    facilities: [] as string[]
  })

  // Application form state
  const [applicationForm, setApplicationForm] = useState({
    roomType: 'any' as 'single' | 'double' | 'triple' | 'quad' | 'any',
    floor: 'any' as 'ground' | 'first' | 'second' | 'third' | 'any',
    amenities: [] as string[],
    maxBudget: 15000,
    preferredRoommates: '',
    avoidRoommates: '',
    emergencyContact: user.phone || '',
    medicalConditions: '',
    specialRequirements: ''
  })

  const availableFacilities = ['WiFi', 'Laundry', 'Mess', 'Gym', 'Study Hall', 'Recreation Room', 'Security', 'Library', 'Medical Room', 'Parking']
  const availableAmenities = ['AC', 'Fan', 'WiFi', 'Study Table', 'Wardrobe', 'Attached Bathroom', 'Common Bathroom', 'Balcony']

  // Apply filters
  useEffect(() => {
    let filtered = [...hostels]

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(hostel => 
        hostel.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        hostel.location.toLowerCase().includes(filters.search.toLowerCase()) ||
        hostel.description.toLowerCase().includes(filters.search.toLowerCase())
      )
    }

    // Location filter
    if (filters.location !== 'all') {
      filtered = filtered.filter(hostel => hostel.location.toLowerCase().includes(filters.location))
    }

    // Gender filter
    if (filters.gender !== 'all') {
      filtered = filtered.filter(hostel => 
        hostel.gender === filters.gender || hostel.gender === 'mixed'
      )
    }

    // Price range filter
    if (filters.priceRange !== 'all') {
      const [min, max] = filters.priceRange.split('-').map(Number)
      filtered = filtered.filter(hostel => 
        hostel.priceRange.min >= min && hostel.priceRange.max <= max
      )
    }

    // Rating filter
    if (filters.rating !== 'all') {
      const minRating = parseFloat(filters.rating)
      filtered = filtered.filter(hostel => hostel.rating >= minRating)
    }

    // Facilities filter
    if (filters.facilities.length > 0) {
      filtered = filtered.filter(hostel =>
        filters.facilities.every(facility => hostel.facilities.includes(facility))
      )
    }

    setFilteredHostels(filtered)
  }, [filters])

  const handleFacilityToggle = (facility: string) => {
    setFilters(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }))
  }

  const handleAmenityToggle = (amenity: string) => {
    setApplicationForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleApplyToHostel = () => {
    if (!selectedHostel) return

    const newApplication: Application = {
      id: `app-${Date.now()}`,
      studentId: user.id,
      hostelId: selectedHostel.id,
      roomPreferences: {
        type: applicationForm.roomType,
        floor: applicationForm.floor,
        amenities: applicationForm.amenities,
        maxBudget: applicationForm.maxBudget
      },
      roommatePreferences: {
        preferred: applicationForm.preferredRoommates.split(',').map(s => s.trim()).filter(Boolean),
        avoid: applicationForm.avoidRoommates.split(',').map(s => s.trim()).filter(Boolean)
      },
      personalInfo: {
        emergencyContact: applicationForm.emergencyContact,
        medicalConditions: applicationForm.medicalConditions,
        specialRequirements: applicationForm.specialRequirements
      },
      status: 'pending',
      appliedAt: new Date().toISOString()
    }

    setApplications(prev => [...prev, newApplication])
    setIsApplyDialogOpen(false)
    setSelectedHostel(null)
    
    // Reset form
    setApplicationForm({
      roomType: 'any',
      floor: 'any',
      amenities: [],
      maxBudget: 15000,
      preferredRoommates: '',
      avoidRoommates: '',
      emergencyContact: user.phone || '',
      medicalConditions: '',
      specialRequirements: ''
    })

    toast({
      title: "Application Submitted",
      description: `Your application to ${selectedHostel.name} has been submitted successfully`
    })
  }

  const getStatusIcon = (status: Application['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'allocated':
        return <CheckCircle className="h-4 w-4 text-blue-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: Application['status']) => {
    switch (status) {
      case 'pending':
        return 'secondary'
      case 'approved':
        return 'default'
      case 'rejected':
        return 'destructive'
      case 'allocated':
        return 'default'
      default:
        return 'outline'
    }
  }

  const userApplications = applications.filter(app => app.studentId === user.id)

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Welcome, {user.name}!</h2>
        <p className="text-blue-100">
          Find and apply to the perfect hostel for your stay. Browse available hostels, 
          filter by your preferences, and track your applications.
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>{user.rollNumber} • {user.department}</span>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            <span>Year {user.year} • CGPA: {user.cgpa}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            <span>{user.phone}</span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="hostels" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="hostels">Browse Hostels</TabsTrigger>
          <TabsTrigger value="applications">My Applications ({userApplications.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="hostels" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Hostels
              </CardTitle>
              <CardDescription>
                Use filters to find hostels that match your preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Search */}
                <div className="space-y-2">
                  <Label>Search</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search hostels..."
                      value={filters.search}
                      onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                      className="pl-8"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="north">North Campus</SelectItem>
                      <SelectItem value="south">South Campus</SelectItem>
                      <SelectItem value="central">Central Campus</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={filters.gender} onValueChange={(value) => setFilters(prev => ({ ...prev, gender: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div className="space-y-2">
                  <Label>Price Range</Label>
                  <Select value={filters.priceRange} onValueChange={(value) => setFilters(prev => ({ ...prev, priceRange: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Prices</SelectItem>
                      <SelectItem value="5000-10000">₹5,000 - ₹10,000</SelectItem>
                      <SelectItem value="10000-15000">₹10,000 - ₹15,000</SelectItem>
                      <SelectItem value="15000-20000">₹15,000 - ₹20,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Rating */}
                <div className="space-y-2">
                  <Label>Minimum Rating</Label>
                  <Select value={filters.rating} onValueChange={(value) => setFilters(prev => ({ ...prev, rating: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Ratings</SelectItem>
                      <SelectItem value="4.0">4.0+ Stars</SelectItem>
                      <SelectItem value="3.5">3.5+ Stars</SelectItem>
                      <SelectItem value="3.0">3.0+ Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Facilities Filter */}
              <div className="mt-4">
                <Label className="text-base font-medium">Required Facilities</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2 mt-2">
                  {availableFacilities.map((facility) => (
                    <div key={facility} className="flex items-center space-x-2">
                      <Checkbox
                        id={facility}
                        checked={filters.facilities.includes(facility)}
                        onCheckedChange={() => handleFacilityToggle(facility)}
                      />
                      <Label htmlFor={facility} className="text-sm">
                        {facility}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              <div className="mt-4 flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => setFilters({
                    search: '',
                    location: 'all',
                    gender: 'all',
                    priceRange: 'all',
                    rating: 'all',
                    facilities: []
                  })}
                >
                  Clear All Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Hostels Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredHostels.map((hostel) => (
              <Card key={hostel.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{hostel.name}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <MapPin className="h-4 w-4" />
                        {hostel.location}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{hostel.rating}</span>
                        <span className="text-sm text-muted-foreground">({hostel.reviews})</span>
                      </div>
                      <Badge variant="outline" className="mt-1">
                        {hostel.gender}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{hostel.description}</p>
                  
                  {/* Availability */}
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Availability</p>
                      <p className="text-xs text-muted-foreground">
                        {hostel.availableRooms} of {hostel.totalRooms} rooms available
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Price Range</p>
                      <p className="text-xs text-muted-foreground">
                        ₹{hostel.priceRange.min.toLocaleString()} - ₹{hostel.priceRange.max.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Facilities */}
                  <div>
                    <p className="text-sm font-medium mb-2">Facilities</p>
                    <div className="flex flex-wrap gap-1">
                      {hostel.facilities.slice(0, 6).map((facility) => (
                        <Badge key={facility} variant="secondary" className="text-xs">
                          {facility}
                        </Badge>
                      ))}
                      {hostel.facilities.length > 6 && (
                        <Badge variant="outline" className="text-xs">
                          +{hostel.facilities.length - 6} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3 w-3" />
                      <span>{hostel.contact.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3" />
                      <span>{hostel.contact.warden}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1">
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{hostel.name}</DialogTitle>
                          <DialogDescription>{hostel.location}</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-2">Description</h4>
                            <p className="text-sm text-muted-foreground">{hostel.description}</p>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Address</h4>
                            <p className="text-sm text-muted-foreground">{hostel.address}</p>
                          </div>

                          <div>
                            <h4 className="font-medium mb-2">All Facilities</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {hostel.facilities.map((facility) => (
                                <div key={facility} className="flex items-center gap-2 text-sm">
                                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                  {facility}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h4 className="font-medium mb-2">Rules & Regulations</h4>
                            <ul className="space-y-1">
                              {hostel.rules.map((rule, index) => (
                                <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                                  <span className="text-blue-500 mt-1">•</span>
                                  {rule}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-medium mb-2">Contact Information</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4" />
                                <span>{hostel.contact.phone}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4" />
                                <span>{hostel.contact.email}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                <span>Warden: {hostel.contact.warden}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setSelectedHostel(hostel)
                        setIsApplyDialogOpen(true)
                      }}
                      disabled={hostel.availableRooms === 0 || userApplications.some(app => app.hostelId === hostel.id)}
                    >
                      {userApplications.some(app => app.hostelId === hostel.id) ? 'Applied' : 'Apply Now'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredHostels.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No hostels match your current filters.</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setFilters({
                    search: '',
                    location: 'all',
                    gender: 'all',
                    priceRange: 'all',
                    rating: 'all',
                    facilities: []
                  })}
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                My Applications
              </CardTitle>
              <CardDescription>
                Track the status of your hostel applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userApplications.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">You haven't applied to any hostels yet.</p>
                  <Button className="mt-4" onClick={() => document.querySelector('[value="hostels"]')?.click()}>
                    Browse Hostels
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {userApplications.map((application) => {
                    const hostel = hostels.find(h => h.id === application.hostelId)
                    if (!hostel) return null

                    return (
                      <div key={application.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-medium text-lg">{hostel.name}</h4>
                            <p className="text-sm text-muted-foreground">{hostel.location}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(application.status)}
                            <Badge variant={getStatusColor(application.status)}>
                              {application.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                          <div>
                            <h5 className="font-medium text-sm mb-1">Room Preferences</h5>
                            <div className="text-xs text-muted-foreground space-y-1">
                              <p>Type: {application.roomPreferences.type}</p>
                              <p>Floor: {application.roomPreferences.floor}</p>
                              <p>Budget: ₹{application.roomPreferences.maxBudget.toLocaleString()}</p>
                            </div>
                          </div>
                          <div>
                            <h5 className="font-medium text-sm mb-1">Application Details</h5>
                            <div className="text-xs text-muted-foreground space-y-1">
                              <p>Applied: {new Date(application.appliedAt).toLocaleDateString()}</p>
                              {application.processedAt && (
                                <p>Processed: {new Date(application.processedAt).toLocaleDateString()}</p>
                              )}
                            </div>
                          </div>
                        </div>

                        {application.roomPreferences.amenities.length > 0 && (
                          <div className="mb-3">
                            <h5 className="font-medium text-sm mb-1">Preferred Amenities</h5>
                            <div className="flex flex-wrap gap-1">
                              {application.roomPreferences.amenities.map((amenity) => (
                                <Badge key={amenity} variant="outline" className="text-xs">
                                  {amenity}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {application.adminNotes && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <h5 className="font-medium text-sm mb-1">Admin Notes</h5>
                            <p className="text-xs text-muted-foreground">{application.adminNotes}</p>
                          </div>
                        )}

                        {application.allocatedRoom && (
                          <div className="mt-3 p-3 bg-green-50 rounded-lg">
                            <h5 className="font-medium text-sm mb-1 text-green-800">Allocated Room</h5>
                            <p className="text-xs text-green-700">
                              Room {rooms.find(r => r.id === application.allocatedRoom)?.number} - 
                              {rooms.find(r => r.id === application.allocatedRoom)?.type} room
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Application Dialog */}
      <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Apply to {selectedHostel?.name}</DialogTitle>
            <DialogDescription>
              Fill out your preferences and personal information
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Room Preferences */}
            <div>
              <h4 className="font-medium mb-3">Room Preferences</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Room Type</Label>
                  <Select value={applicationForm.roomType} onValueChange={(value: any) => setApplicationForm(prev => ({ ...prev, roomType: value }))}>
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
                </div>

                <div>
                  <Label>Floor Preference</Label>
                  <Select value={applicationForm.floor} onValueChange={(value: any) => setApplicationForm(prev => ({ ...prev, floor: value }))}>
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
                </div>
              </div>

              <div className="mt-4">
                <Label>Maximum Budget (₹/month)</Label>
                <Input
                  type="number"
                  value={applicationForm.maxBudget}
                  onChange={(e) => setApplicationForm(prev => ({ ...prev, maxBudget: parseInt(e.target.value) }))}
                  className="mt-1"
                />
              </div>

              <div className="mt-4">
                <Label className="text-base font-medium">Preferred Amenities</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                  {availableAmenities.map((amenity) => (
                    <div key={amenity} className="flex items-center space-x-2">
                      <Checkbox
                        id={amenity}
                        checked={applicationForm.amenities.includes(amenity)}
                        onCheckedChange={() => handleAmenityToggle(amenity)}
                      />
                      <Label htmlFor={amenity} className="text-sm">
                        {amenity}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Roommate Preferences */}
            <div>
              <h4 className="font-medium mb-3">Roommate Preferences</h4>
              <div className="space-y-4">
                <div>
                  <Label>Preferred Roommates (Roll Numbers, comma-separated)</Label>
                  <Input
                    placeholder="e.g., CS21002, CS21003"
                    value={applicationForm.preferredRoommates}
                    onChange={(e) => setApplicationForm(prev => ({ ...prev, preferredRoommates: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Avoid Roommates (Roll Numbers, comma-separated)</Label>
                  <Input
                    placeholder="e.g., CS21004, CS21005"
                    value={applicationForm.avoidRoommates}
                    onChange={(e) => setApplicationForm(prev => ({ ...prev, avoidRoommates: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div>
              <h4 className="font-medium mb-3">Personal Information</h4>
              <div className="space-y-4">
                <div>
                  <Label>Emergency Contact</Label>
                  <Input
                    value={applicationForm.emergencyContact}
                    onChange={(e) => setApplicationForm(prev => ({ ...prev, emergencyContact: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Medical Conditions (if any)</Label>
                  <Textarea
                    placeholder="Mention any medical conditions or allergies"
                    value={applicationForm.medicalConditions}
                    onChange={(e) => setApplicationForm(prev => ({ ...prev, medicalConditions: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Special Requirements</Label>
                  <Textarea
                    placeholder="Any special requirements or preferences"
                    value={applicationForm.specialRequirements}
                    onChange={(e) => setApplicationForm(prev => ({ ...prev, specialRequirements: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleApplyToHostel}>
                Submit Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
