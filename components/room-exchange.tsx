"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { ArrowRightLeft, Clock, Check, X, AlertCircle } from 'lucide-react'
import { Student, Room, ExchangeRequest } from '@/types'

interface RoomExchangeProps {
  currentUser: Student | null
  students: Student[]
  rooms: Room[]
  exchangeRequests: ExchangeRequest[]
  onCreateRequest: (request: ExchangeRequest) => void
  onUpdateRequest: (request: ExchangeRequest) => void
}

export default function RoomExchange({
  currentUser,
  students,
  rooms,
  exchangeRequests,
  onCreateRequest,
  onUpdateRequest
}: RoomExchangeProps) {
  const [selectedTargetStudent, setSelectedTargetStudent] = useState<string>('')
  const [reason, setReason] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const currentRoom = currentUser?.allocatedRoom ? 
    rooms.find(r => r.id === currentUser.allocatedRoom) : null

  const eligibleStudents = students.filter(student => 
    student.id !== currentUser?.id &&
    student.allocatedRoom &&
    student.gender === currentUser?.gender &&
    student.allocationStatus === 'allocated'
  )

  const userRequests = exchangeRequests.filter(request => 
    request.requesterId === currentUser?.id
  )

  const incomingRequests = exchangeRequests.filter(request =>
    request.targetStudentId === currentUser?.id && request.status === 'pending'
  )

  const handleCreateRequest = () => {
    if (!currentUser || !selectedTargetStudent || !reason.trim() || !currentRoom) {
      toast({
        title: "Invalid Request",
        description: "Please fill all required fields",
        variant: "destructive"
      })
      return
    }

    const targetStudent = students.find(s => s.id === selectedTargetStudent)
    if (!targetStudent?.allocatedRoom) {
      toast({
        title: "Invalid Target",
        description: "Selected student doesn't have an allocated room",
        variant: "destructive"
      })
      return
    }

    // Check if request already exists
    const existingRequest = exchangeRequests.find(request =>
      request.requesterId === currentUser.id &&
      request.targetStudentId === selectedTargetStudent &&
      request.status === 'pending'
    )

    if (existingRequest) {
      toast({
        title: "Request Already Exists",
        description: "You already have a pending request with this student",
        variant: "destructive"
      })
      return
    }

    const newRequest: ExchangeRequest = {
      id: Date.now().toString(),
      requesterId: currentUser.id,
      requesterRoom: currentRoom.id,
      targetStudentId: selectedTargetStudent,
      targetRoom: targetStudent.allocatedRoom,
      reason: reason.trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    }

    onCreateRequest(newRequest)
    
    // Reset form
    setSelectedTargetStudent('')
    setReason('')
    setIsDialogOpen(false)
    
    toast({
      title: "Exchange Request Sent",
      description: "Your room exchange request has been submitted"
    })
  }

  const handleRespondToRequest = (requestId: string, response: 'approved' | 'rejected') => {
    const request = exchangeRequests.find(r => r.id === requestId)
    if (!request) return

    const updatedRequest: ExchangeRequest = {
      ...request,
      status: response
    }

    onUpdateRequest(updatedRequest)
    
    toast({
      title: `Request ${response === 'approved' ? 'Accepted' : 'Declined'}`,
      description: `You have ${response === 'approved' ? 'accepted' : 'declined'} the room exchange request`
    })
  }

  if (!currentUser) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">Please log in to access room exchange</p>
        </CardContent>
      </Card>
    )
  }

  if (!currentRoom) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-500" />
            Room Exchange Not Available
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            You need to have an allocated room to use the room exchange feature.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Current Room Info */}
      <Card>
        <CardHeader>
          <CardTitle>Your Current Room</CardTitle>
          <CardDescription>
            Room details and exchange eligibility
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Room Information</h4>
              <div className="space-y-1 text-sm">
                <p><strong>Room:</strong> {currentRoom.number}</p>
                <p><strong>Building:</strong> {currentRoom.building}</p>
                <p><strong>Floor:</strong> {currentRoom.floor}</p>
                <p><strong>Type:</strong> {currentRoom.type}</p>
                <p><strong>Price:</strong> ₹{currentRoom.pricePerBed}/month</p>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Amenities</h4>
              <div className="flex flex-wrap gap-1">
                {currentRoom.amenities.map(amenity => (
                  <Badge key={amenity} variant="outline" className="text-xs">
                    {amenity}
                  </Badge>
                ))}
              </div>
              
              {currentRoom.occupants.length > 1 && (
                <div className="mt-3">
                  <h4 className="font-medium mb-2">Current Roommates</h4>
                  <div className="space-y-1">
                    {currentRoom.occupants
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

      {/* Create Exchange Request */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5" />
                Room Exchange Requests
              </CardTitle>
              <CardDescription>
                Exchange rooms with other students
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>Create Exchange Request</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New Room Exchange Request</DialogTitle>
                  <DialogDescription>
                    Request to exchange your room with another student
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="target-student">Select Student</Label>
                    <Select value={selectedTargetStudent} onValueChange={setSelectedTargetStudent}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a student to exchange with" />
                      </SelectTrigger>
                      <SelectContent>
                        {eligibleStudents.map(student => {
                          const room = rooms.find(r => r.id === student.allocatedRoom)
                          return (
                            <SelectItem key={student.id} value={student.id}>
                              <div className="flex justify-between items-center w-full">
                                <span>{student.name}</span>
                                <span className="text-xs text-muted-foreground ml-2">
                                  Room {room?.number} • {room?.building}
                                </span>
                              </div>
                            </SelectItem>
                          )
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {selectedTargetStudent && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Exchange Preview</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-medium">Your Room</p>
                          <p>{currentRoom.number} ({currentRoom.building})</p>
                          <p>{currentRoom.type} • Floor {currentRoom.floor}</p>
                        </div>
                        <div>
                          <p className="font-medium">Target Room</p>
                          {(() => {
                            const targetStudent = students.find(s => s.id === selectedTargetStudent)
                            const targetRoom = targetStudent?.allocatedRoom ? 
                              rooms.find(r => r.id === targetStudent.allocatedRoom) : null
                            return targetRoom ? (
                              <>
                                <p>{targetRoom.number} ({targetRoom.building})</p>
                                <p>{targetRoom.type} • Floor {targetRoom.floor}</p>
                              </>
                            ) : <p>Room not found</p>
                          })()}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor="reason">Reason for Exchange</Label>
                    <Textarea
                      id="reason"
                      placeholder="Explain why you want to exchange rooms..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-2"
                    />
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateRequest}>
                      Send Request
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Your Requests */}
            <div>
              <h3 className="font-medium mb-3">Your Requests ({userRequests.length})</h3>
              {userRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground">No exchange requests sent</p>
              ) : (
                <div className="space-y-3">
                  {userRequests.map(request => {
                    const targetStudent = students.find(s => s.id === request.targetStudentId)
                    const targetRoom = rooms.find(r => r.id === request.targetRoom)
                    
                    return (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium">
                              Exchange with {targetStudent?.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {currentRoom.number} ↔ {targetRoom?.number}
                            </p>
                          </div>
                          <Badge variant={
                            request.status === 'pending' ? 'secondary' :
                            request.status === 'approved' ? 'default' :
                            request.status === 'rejected' ? 'destructive' : 'default'
                          }>
                            {request.status}
                          </Badge>
                        </div>
                        
                        <p className="text-sm mb-2">{request.reason}</p>
                        
                        <p className="text-xs text-muted-foreground">
                          Sent on {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                        
                        {request.adminResponse && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                            <p className="font-medium">Admin Response:</p>
                            <p>{request.adminResponse}</p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Incoming Requests */}
            <div>
              <h3 className="font-medium mb-3">
                Incoming Requests ({incomingRequests.length})
              </h3>
              {incomingRequests.length === 0 ? (
                <p className="text-sm text-muted-foreground">No incoming exchange requests</p>
              ) : (
                <div className="space-y-3">
                  {incomingRequests.map(request => {
                    const requester = students.find(s => s.id === request.requesterId)
                    const requesterRoom = rooms.find(r => r.id === request.requesterRoom)
                    
                    return (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium">
                              Request from {requester?.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {requesterRoom?.number} ↔ {currentRoom.number}
                            </p>
                          </div>
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        </div>
                        
                        <p className="text-sm mb-2">{request.reason}</p>
                        
                        <div className="grid grid-cols-2 gap-4 mb-3 text-xs">
                          <div className="p-2 bg-gray-50 rounded">
                            <p className="font-medium">Their Room</p>
                            <p>{requesterRoom?.number} ({requesterRoom?.building})</p>
                            <p>{requesterRoom?.type} • Floor {requesterRoom?.floor}</p>
                            <p>₹{requesterRoom?.pricePerBed}/month</p>
                          </div>
                          <div className="p-2 bg-blue-50 rounded">
                            <p className="font-medium">Your Room</p>
                            <p>{currentRoom.number} ({currentRoom.building})</p>
                            <p>{currentRoom.type} • Floor {currentRoom.floor}</p>
                            <p>₹{currentRoom.pricePerBed}/month</p>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleRespondToRequest(request.id, 'approved')}
                            className="flex items-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRespondToRequest(request.id, 'rejected')}
                            className="flex items-center gap-1"
                          >
                            <X className="h-3 w-3" />
                            Decline
                          </Button>
                        </div>
                        
                        <p className="text-xs text-muted-foreground mt-2">
                          Received on {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exchange History */}
      <Card>
        <CardHeader>
          <CardTitle>Exchange History</CardTitle>
          <CardDescription>
            Past room exchange requests and outcomes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {exchangeRequests
              .filter(request => 
                (request.requesterId === currentUser.id || request.targetStudentId === currentUser.id) &&
                request.status !== 'pending'
              )
              .map(request => {
                const isRequester = request.requesterId === currentUser.id
                const otherStudent = students.find(s => 
                  s.id === (isRequester ? request.targetStudentId : request.requesterId)
                )
                const otherRoom = rooms.find(r => 
                  r.id === (isRequester ? request.targetRoom : request.requesterRoom)
                )
                
                return (
                  <div key={request.id} className="border rounded-lg p-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium">
                          {isRequester ? 'Requested exchange with' : 'Request from'} {otherStudent?.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(request.createdAt).toLocaleDateString()} • 
                          Room {otherRoom?.number}
                        </p>
                      </div>
                      <Badge variant={
                        request.status === 'approved' ? 'default' :
                        request.status === 'rejected' ? 'destructive' :
                        request.status === 'completed' ? 'default' : 'secondary'
                      }>
                        {request.status}
                      </Badge>
                    </div>
                  </div>
                )
              })
            }
            
            {exchangeRequests
              .filter(request => 
                (request.requesterId === currentUser.id || request.targetStudentId === currentUser.id) &&
                request.status !== 'pending'
              ).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No exchange history found
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
