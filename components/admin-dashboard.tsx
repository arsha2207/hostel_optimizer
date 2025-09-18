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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { Plus, Trash2, Edit, Users, Building, FileText, CheckCircle, XCircle, Clock, Search, Filter, Eye, Settings, BarChart3 } from 'lucide-react'
import { User, Hostel, Room, Application } from '@/types'
import { hostels as initialHostels, rooms as initialRooms, sampleApplications } from '@/lib/data'

interface AdminDashboardProps {
  user: User
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [hostels, setHostels] = useState<Hostel[]>(initialHostels)
  const [rooms, setRooms] = useState<Room[]>(initialRooms)
  const [applications, setApplications] = useState<Application[]>(sampleApplications)
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  
  // Dialog states
  const [isAddHostelOpen, setIsAddHostelOpen] = useState(false)
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false)
  const [isEditHostelOpen, setIsEditHostelOpen] = useState(false)
  const [isEditRoomOpen, setIsEditRoomOpen] = useState(false)
  const [isViewApplicationOpen, setIsViewApplicationOpen] = useState(false)

  // Form states
  const [hostelForm, setHostelForm] = useState({
    name: '',
    description: '',
    location: '',
    address: '',
    facilities: [] as string[],
    totalRooms: 0,
    priceMin: 5000,
    priceMax: 20000,
    gender: 'mixed' as 'male' | 'female' | 'mixed',
    phone: '',
    email: '',
    warden: ''
  })

  const [roomForm, setRoomForm] = useState({
    hostelId: '',
    number: '',
    floor: 1,
    type: 'double' as 'single' | 'double' | 'triple' | 'quad',
    price: 10000,
    amenities: [] as string[]
  })

  // Filter states
  const [applicationFilters, setApplicationFilters] = useState({
    status: 'all',
    hostel: 'all',
    search: ''
  })

  const availableFacilities = ['WiFi', 'Laundry', 'Mess', 'Gym', 'Study Hall', 'Recreation Room', 'Security', 'Library', 'Medical Room', 'Parking']
  const availableAmenities = ['AC', 'Fan', 'WiFi', 'Study Table', 'Wardrobe', 'Attached Bathroom', 'Common Bathroom', 'Balcony']

  // Statistics
  const stats = {
    totalHostels: hostels.length,
    totalRooms: rooms.length,
    occupiedRooms: rooms.filter(r => r.occupants.length > 0).length,
    totalApplications: applications.length,
    pendingApplications: applications.filter(a => a.status === 'pending').length,
    approvedApplications: applications.filter(a => a.status === 'approved').length,
    totalCapacity: rooms.reduce((sum, room) => sum + room.capacity, 0),
    currentOccupancy: rooms.reduce((sum, room) => sum + room.occupants.length, 0)
  }

  const occupancyRate = stats.totalCapacity > 0 ? (stats.currentOccupancy / stats.totalCapacity) * 100 : 0

  // Handle facility toggle for hostel form
  const handleFacilityToggle = (facility: string) => {
    setHostelForm(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }))
  }

  // Handle amenity toggle for room form
  const handleAmenityToggle = (amenity: string) => {
    setRoomForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  // Add new hostel
  const handleAddHostel = () => {
    if (!hostelForm.name || !hostelForm.location) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    const newHostel: Hostel = {
      id: `hostel-${Date.now()}`,
      name: hostelForm.name,
      description: hostelForm.description,
      location: hostelForm.location,
      address: hostelForm.address,
      facilities: hostelForm.facilities,
      images: ['/placeholder-hostel.jpg'],
      totalRooms: hostelForm.totalRooms,
      availableRooms: hostelForm.totalRooms,
      priceRange: { min: hostelForm.priceMin, max: hostelForm.priceMax },
      gender: hostelForm.gender,
      rating: 0,
      reviews: 0,
      rules: ['Follow hostel timings', 'Maintain cleanliness', 'No loud music after 10 PM'],
      contact: {
        phone: hostelForm.phone,
        email: hostelForm.email,
        warden: hostelForm.warden
      }
    }

    setHostels(prev => [...prev, newHostel])
    setIsAddHostelOpen(false)
    
    // Reset form
    setHostelForm({
      name: '',
      description: '',
      location: '',
      address: '',
      facilities: [],
      totalRooms: 0,
      priceMin: 5000,
      priceMax: 20000,
      gender: 'mixed',
      phone: '',
      email: '',
      warden: ''
    })

    toast({
      title: "Hostel Added",
      description: `${newHostel.name} has been added successfully`
    })
  }

  // Add new room
  const handleAddRoom = () => {
    if (!roomForm.hostelId || !roomForm.number) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    const newRoom: Room = {
      id: `room-${Date.now()}`,
      hostelId: roomForm.hostelId,
      number: roomForm.number,
      floor: roomForm.floor,
      type: roomForm.type,
      capacity: roomForm.type === 'single' ? 1 : roomForm.type === 'double' ? 2 : roomForm.type === 'triple' ? 3 : 4,
      price: roomForm.price,
      amenities: roomForm.amenities,
      status: 'available',
      occupants: [],
      images: ['/placeholder-room.jpg']
    }

    setRooms(prev => [...prev, newRoom])
    setIsAddRoomOpen(false)
    
    // Reset form
    setRoomForm({
      hostelId: '',
      number: '',
      floor: 1,
      type: 'double',
      price: 10000,
      amenities: []
    })

    toast({
      title: "Room Added",
      description: `Room ${newRoom.number} has been added successfully`
    })
  }

  // Delete hostel
  const handleDeleteHostel = (hostelId: string) => {
    // Check if hostel has rooms
    const hostelRooms = rooms.filter(r => r.hostelId === hostelId)
    if (hostelRooms.length > 0) {
      toast({
        title: "Cannot Delete",
        description: "Please remove all rooms from this hostel first",
        variant: "destructive"
      })
      return
    }

    setHostels(prev => prev.filter(h => h.id !== hostelId))
    toast({
      title: "Hostel Deleted",
      description: "Hostel has been deleted successfully"
    })
  }

  // Delete room
  const handleDeleteRoom = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId)
    if (room && room.occupants.length > 0) {
      toast({
        title: "Cannot Delete",
        description: "Room has occupants. Please relocate them first",
        variant: "destructive"
      })
      return
    }

    setRooms(prev => prev.filter(r => r.id !== roomId))
    toast({
      title: "Room Deleted",
      description: "Room has been deleted successfully"
    })
  }

  // Handle application approval/rejection
  const handleApplicationAction = (applicationId: string, action: 'approve' | 'reject', notes?: string) => {
    setApplications(prev => prev.map(app => 
      app.id === applicationId 
        ? { 
            ...app, 
            status: action === 'approve' ? 'approved' : 'rejected',
            processedAt: new Date().toISOString(),
            adminNotes: notes
          }
        : app
    ))

    toast({
      title: `Application ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `The application has been ${action === 'approve' ? 'approved' : 'rejected'} successfully`
    })

    setIsViewApplicationOpen(false)
    setSelectedApplication(null)
  }

  // Filter applications
  const filteredApplications = applications.filter(app => {
    if (applicationFilters.status !== 'all' && app.status !== applicationFilters.status) return false
    if (applicationFilters.hostel !== 'all' && app.hostelId !== applicationFilters.hostel) return false
    if (applicationFilters.search) {
      const hostel = hostels.find(h => h.id === app.hostelId)
      const searchTerm = applicationFilters.search.toLowerCase()
      return hostel?.name.toLowerCase().includes(searchTerm) || 
             app.id.toLowerCase().includes(searchTerm)
    }
    return true
  })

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
        return <Clock className="h-4 w-4 text-gray-500" />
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

  return (
    <div className="space-y-6">
      {/* Admin Welcome */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
        <p className="text-purple-100">
          Manage hostels, rooms, and student applications. Monitor occupancy and approve requests.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hostels</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalHostels}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRooms}</div>
            <p className="text-xs text-muted-foreground">
              {stats.occupiedRooms} occupied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{occupancyRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.currentOccupancy} of {stats.totalCapacity} beds
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingApplications}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalApplications} total applications
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="hostels" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="hostels">Hostels & Rooms</TabsTrigger>
          <TabsTrigger value="applications">Applications ({stats.pendingApplications})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="hostels" className="space-y-6">
          {/* Hostels Management */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Hostels Management</CardTitle>
                  <CardDescription>Add, edit, and manage hostels</CardDescription>
                </div>
                <Dialog open={isAddHostelOpen} onOpenChange={setIsAddHostelOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Hostel
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Hostel</DialogTitle>
                      <DialogDescription>
                        Create a new hostel with facilities and contact information
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label>Hostel Name *</Label>
                          <Input
                            value={hostelForm.name}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Enter hostel name"
                          />
                        </div>
                        <div>
                          <Label>Location *</Label>
                          <Input
                            value={hostelForm.location}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, location: e.target.value }))}
                            placeholder="e.g., North Campus"
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Description</Label>
                        <Textarea
                          value={hostelForm.description}
                          onChange={(e) => setHostelForm(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Brief description of the hostel"
                        />
                      </div>

                      <div>
                        <Label>Address</Label>
                        <Textarea
                          value={hostelForm.address}
                          onChange={(e) => setHostelForm(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="Complete address"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Total Rooms</Label>
                          <Input
                            type="number"
                            value={hostelForm.totalRooms}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, totalRooms: parseInt(e.target.value) }))}
                          />
                        </div>
                        <div>
                          <Label>Min Price (₹)</Label>
                          <Input
                            type="number"
                            value={hostelForm.priceMin}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, priceMin: parseInt(e.target.value) }))}
                          />
                        </div>
                        <div>
                          <Label>Max Price (₹)</Label>
                          <Input
                            type="number"
                            value={hostelForm.priceMax}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, priceMax: parseInt(e.target.value) }))}
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Gender</Label>
                        <Select value={hostelForm.gender} onValueChange={(value: any) => setHostelForm(prev => ({ ...prev, gender: value }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="mixed">Mixed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-base font-medium">Facilities</Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                          {availableFacilities.map((facility) => (
                            <div key={facility} className="flex items-center space-x-2">
                              <Checkbox
                                id={facility}
                                checked={hostelForm.facilities.includes(facility)}
                                onCheckedChange={() => handleFacilityToggle(facility)}
                              />
                              <Label htmlFor={facility} className="text-sm">
                                {facility}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Phone</Label>
                          <Input
                            value={hostelForm.phone}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, phone: e.target.value }))}
                            placeholder="+91 XXXXXXXXXX"
                          />
                        </div>
                        <div>
                          <Label>Email</Label>
                          <Input
                            type="email"
                            value={hostelForm.email}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="hostel@example.com"
                          />
                        </div>
                        <div>
                          <Label>Warden Name</Label>
                          <Input
                            value={hostelForm.warden}
                            onChange={(e) => setHostelForm(prev => ({ ...prev, warden: e.target.value }))}
                            placeholder="Warden name"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setIsAddHostelOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddHostel}>
                          Add Hostel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {hostels.map((hostel) => (
                  <div key={hostel.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-lg">{hostel.name}</h4>
                        <p className="text-sm text-muted-foreground">{hostel.location}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span>Total Rooms: {hostel.totalRooms}</span>
                          <span>Available: {hostel.availableRooms}</span>
                          <Badge variant="outline">{hostel.gender}</Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Hostel</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {hostel.name}? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteHostel(hostel.id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm text-muted-foreground">{hostel.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-3">
                      {hostel.facilities.map((facility) => (
                        <Badge key={facility} variant="secondary" className="text-xs">
                          {facility}
                        </Badge>
                      ))}
                    </div>

                    {/* Rooms for this hostel */}
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="font-medium">Rooms</h5>
                        <Dialog open={isAddRoomOpen} onOpenChange={setIsAddRoomOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" onClick={() => setRoomForm(prev => ({ ...prev, hostelId: hostel.id }))}>
                              <Plus className="h-4 w-4 mr-2" />
                              Add Room
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add New Room</DialogTitle>
                              <DialogDescription>
                                Add a room to {hostel.name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label>Room Number *</Label>
                                  <Input
                                    value={roomForm.number}
                                    onChange={(e) => setRoomForm(prev => ({ ...prev, number: e.target.value }))}
                                    placeholder="e.g., 101, A-201"
                                  />
                                </div>
                                <div>
                                  <Label>Floor</Label>
                                  <Input
                                    type="number"
                                    value={roomForm.floor}
                                    onChange={(e) => setRoomForm(prev => ({ ...prev, floor: parseInt(e.target.value) }))}
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label>Room Type</Label>
                                  <Select value={roomForm.type} onValueChange={(value: any) => setRoomForm(prev => ({ ...prev, type: value }))}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="single">Single</SelectItem>
                                      <SelectItem value="double">Double</SelectItem>
                                      <SelectItem value="triple">Triple</SelectItem>
                                      <SelectItem value="quad">Quad</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>Price (₹/month)</Label>
                                  <Input
                                    type="number"
                                    value={roomForm.price}
                                    onChange={(e) => setRoomForm(prev => ({ ...prev, price: parseInt(e.target.value) }))}
                                  />
                                </div>
                              </div>

                              <div>
                                <Label className="text-base font-medium">Amenities</Label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                                  {availableAmenities.map((amenity) => (
                                    <div key={amenity} className="flex items-center space-x-2">
                                      <Checkbox
                                        id={amenity}
                                        checked={roomForm.amenities.includes(amenity)}
                                        onCheckedChange={() => handleAmenityToggle(amenity)}
                                      />
                                      <Label htmlFor={amenity} className="text-sm">
                                        {amenity}
                                      </Label>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsAddRoomOpen(false)}>
                                  Cancel
                                </Button>
                                <Button onClick={handleAddRoom}>
                                  Add Room
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {rooms
                          .filter(room => room.hostelId === hostel.id)
                          .map((room) => (
                            <div key={room.id} className="border rounded p-3">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <p className="font-medium">Room {room.number}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Floor {room.floor} • {room.type} • ₹{room.price}
                                  </p>
                                </div>
                                <div className="flex gap-1">
                                  <Button size="sm" variant="ghost">
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button size="sm" variant="ghost">
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete Room</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete Room {room.number}?
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteRoom(room.id)}>
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                              
                              <div className="text-xs">
                                <Badge variant={room.status === 'available' ? 'default' : 'secondary'} className="text-xs">
                                  {room.status}
                                </Badge>
                                <p className="mt-1">
                                  Occupancy: {room.occupants.length}/{room.capacity}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-1 mt-2">
                                {room.amenities.slice(0, 3).map((amenity) => (
                                  <Badge key={amenity} variant="outline" className="text-xs">
                                    {amenity}
                                  </Badge>
                                ))}
                                {room.amenities.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{room.amenities.length - 3}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))
                        }
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          {/* Application Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Applications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Status</Label>
                  <Select value={applicationFilters.status} onValueChange={(value) => setApplicationFilters(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="allocated">Allocated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Hostel</Label>
                  <Select value={applicationFilters.hostel} onValueChange={(value) => setApplicationFilters(prev => ({ ...prev, hostel: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Hostels</SelectItem>
                      {hostels.map((hostel) => (
                        <SelectItem key={hostel.id} value={hostel.id}>
                          {hostel.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Search</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search applications..."
                      value={applicationFilters.search}
                      onChange={(e) => setApplicationFilters(prev => ({ ...prev, search: e.target.value }))}
                      className="pl-8"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Applications List */}
          <Card>
            <CardHeader>
              <CardTitle>Student Applications</CardTitle>
              <CardDescription>
                Review and manage student hostel applications
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredApplications.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No applications found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApplications.map((application) => {
                    const hostel = hostels.find(h => h.id === application.hostelId)
                    if (!hostel) return null

                    return (
                      <div key={application.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-medium">Application #{application.id.slice(-6)}</h4>
                            <p className="text-sm text-muted-foreground">
                              {hostel.name} • Applied on {new Date(application.appliedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(application.status)}
                            <Badge variant={getStatusColor(application.status)}>
                              {application.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                          <div>
                            <h5 className="font-medium text-sm mb-1">Student ID</h5>
                            <p className="text-sm text-muted-foreground">{application.studentId}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-sm mb-1">Room Preference</h5>
                            <p className="text-sm text-muted-foreground">
                              {application.roomPreferences.type} • {application.roomPreferences.floor} floor
                            </p>
                          </div>
                          <div>
                            <h5 className="font-medium text-sm mb-1">Budget</h5>
                            <p className="text-sm text-muted-foreground">
                              ₹{application.roomPreferences.maxBudget.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <div className="flex gap-2">
                            {application.roomPreferences.amenities.slice(0, 3).map((amenity) => (
                              <Badge key={amenity} variant="outline" className="text-xs">
                                {amenity}
                              </Badge>
                            ))}
                            {application.roomPreferences.amenities.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{application.roomPreferences.amenities.length - 3} more
                              </Badge>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedApplication(application)
                                setIsViewApplicationOpen(true)
                              }}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                            
                            {application.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleApplicationAction(application.id, 'approve')}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleApplicationAction(application.id, 'reject')}
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </div>

                        {application.adminNotes && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <h5 className="font-medium text-sm mb-1">Admin Notes</h5>
                            <p className="text-sm text-muted-foreground">{application.adminNotes}</p>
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

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Application Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Applications:</span>
                    <span className="font-medium">{stats.totalApplications}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending:</span>
                    <span className="font-medium text-yellow-600">{stats.pendingApplications}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Approved:</span>
                    <span className="font-medium text-green-600">{stats.approvedApplications}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Approval Rate:</span>
                    <span className="font-medium">
                      {stats.totalApplications > 0 ? 
                        Math.round((stats.approvedApplications / stats.totalApplications) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Room Occupancy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Capacity:</span>
                    <span className="font-medium">{stats.totalCapacity} beds</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Current Occupancy:</span>
                    <span className="font-medium">{stats.currentOccupancy} beds</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Available:</span>
                    <span className="font-medium">{stats.totalCapacity - stats.currentOccupancy} beds</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Occupancy Rate:</span>
                    <span className="font-medium">{occupancyRate.toFixed(1)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* View Application Dialog */}
      <Dialog open={isViewApplicationOpen} onOpenChange={setIsViewApplicationOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Review complete application information
            </DialogDescription>
          </DialogHeader>
          
          {selectedApplication && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Application Info</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>ID:</strong> {selectedApplication.id}</p>
                    <p><strong>Student ID:</strong> {selectedApplication.studentId}</p>
                    <p><strong>Applied:</strong> {new Date(selectedApplication.appliedAt).toLocaleDateString()}</p>
                    <p><strong>Status:</strong> 
                      <Badge variant={getStatusColor(selectedApplication.status)} className="ml-2">
                        {selectedApplication.status}
                      </Badge>
                    </p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Hostel</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>Name:</strong> {hostels.find(h => h.id === selectedApplication.hostelId)?.name}</p>
                    <p><strong>Location:</strong> {hostels.find(h => h.id === selectedApplication.hostelId)?.location}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Room Preferences</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>Type:</strong> {selectedApplication.roomPreferences.type}</p>
                    <p><strong>Floor:</strong> {selectedApplication.roomPreferences.floor}</p>
                    <p><strong>Budget:</strong> ₹{selectedApplication.roomPreferences.maxBudget.toLocaleString()}</p>
                  </div>
                  <div>
                    <p><strong>Amenities:</strong></p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedApplication.roomPreferences.amenities.map((amenity) => (
                        <Badge key={amenity} variant="outline" className="text-xs">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Personal Information</h4>
                <div className="space-y-2 text-sm">
                  <p><strong>Emergency Contact:</strong> {selectedApplication.personalInfo.emergencyContact}</p>
                  <p><strong>Medical Conditions:</strong> {selectedApplication.personalInfo.medicalConditions || 'None'}</p>
                  <p><strong>Special Requirements:</strong> {selectedApplication.personalInfo.specialRequirements || 'None'}</p>
                </div>
              </div>

              {selectedApplication.roommatePreferences.preferred.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Roommate Preferences</h4>
                  <div className="text-sm">
                    <p><strong>Preferred:</strong> {selectedApplication.roommatePreferences.preferred.join(', ')}</p>
                    {selectedApplication.roommatePreferences.avoid.length > 0 && (
                      <p><strong>Avoid:</strong> {selectedApplication.roommatePreferences.avoid.join(', ')}</p>
                    )}
                  </div>
                </div>
              )}

              {selectedApplication.status === 'pending' && (
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button
                    variant="destructive"
                    onClick={() => handleApplicationAction(selectedApplication.id, 'reject', 'Application rejected by admin')}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                  <Button
                    onClick={() => handleApplicationAction(selectedApplication.id, 'approve', 'Application approved by admin')}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
