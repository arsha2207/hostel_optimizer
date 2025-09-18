"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { Star, MessageSquare, ThumbsUp, ThumbsDown, Filter } from 'lucide-react'
import { Student, Room, Review } from '@/types'

interface FeedbackSystemProps {
  currentUser: Student | null
  rooms: Room[]
  reviews: Review[]
  onSubmitReview: (review: Review) => void
  canReview: boolean
}

export default function FeedbackSystem({
  currentUser,
  rooms,
  reviews,
  onSubmitReview,
  canReview
}: FeedbackSystemProps) {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [amenityRatings, setAmenityRatings] = useState<Record<string, number>>({})
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [filterRating, setFilterRating] = useState<number | null>(null)

  const allocatedRoom = currentUser?.allocatedRoom ? rooms.find(r => r.id === currentUser.allocatedRoom) : null

  const handleSubmitReview = () => {
    if (!selectedRoom || !currentUser || rating === 0) {
      toast({
        title: "Invalid Review",
        description: "Please provide a rating and select a room",
        variant: "destructive"
      })
      return
    }

    const review: Review = {
      id: Date.now().toString(),
      studentId: currentUser.id,
      roomId: selectedRoom.id,
      rating,
      comment,
      amenityRatings,
      createdAt: new Date().toISOString(),
      isAnonymous
    }

    onSubmitReview(review)
    
    // Reset form
    setRating(0)
    setComment('')
    setAmenityRatings({})
    setIsAnonymous(false)
    setSelectedRoom(null)
    
    toast({
      title: "Review Submitted",
      description: "Thank you for your feedback!"
    })
  }

  const handleAmenityRating = (amenity: string, rating: number) => {
    setAmenityRatings(prev => ({
      ...prev,
      [amenity]: rating
    }))
  }

  const renderStars = (rating: number, onStarClick?: (rating: number) => void, size: 'sm' | 'md' | 'lg' = 'md') => {
    const starSize = size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5'
    
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            } ${onStarClick ? 'cursor-pointer' : ''}`}
            onClick={() => onStarClick?.(star)}
          />
        ))}
      </div>
    )
  }

  const filteredReviews = reviews.filter(review => 
    filterRating === null || review.rating === filterRating
  )

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 0

  const ratingDistribution = [1, 2, 3, 4, 5].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: reviews.length > 0 ? (reviews.filter(r => r.rating === rating).length / reviews.length) * 100 : 0
  }))

  return (
    <div className="space-y-6">
      {/* Review Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-400" />
              Overall Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold">{averageRating.toFixed(1)}</div>
              <div>
                {renderStars(Math.round(averageRating), undefined, 'lg')}
                <p className="text-sm text-muted-foreground mt-1">
                  Based on {reviews.length} reviews
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ratingDistribution.reverse().map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-sm w-8">{rating}★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-400 h-2 rounded-full" 
                      style={{width: `${percentage}%`}}
                    ></div>
                  </div>
                  <span className="text-sm text-muted-foreground w-8">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submit Review */}
      {canReview && allocatedRoom && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Submit Review
            </CardTitle>
            <CardDescription>
              Share your experience with Room {allocatedRoom.number}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label className="text-base font-medium">Overall Rating</Label>
                <div className="mt-2">
                  {renderStars(rating, setRating, 'lg')}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Rate Amenities</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  {allocatedRoom.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center justify-between">
                      <span className="text-sm">{amenity}</span>
                      {renderStars(
                        amenityRatings[amenity] || 0, 
                        (rating) => handleAmenityRating(amenity, rating),
                        'sm'
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="comment" className="text-base font-medium">
                  Comments (Optional)
                </Label>
                <Textarea
                  id="comment"
                  placeholder="Share your detailed experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="mt-2"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="anonymous"
                  checked={isAnonymous}
                  onCheckedChange={setIsAnonymous}
                />
                <Label htmlFor="anonymous">Submit anonymously</Label>
              </div>

              <Button 
                onClick={handleSubmitReview}
                disabled={rating === 0}
                className="w-full"
              >
                Submit Review
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>All Reviews</CardTitle>
              <CardDescription>
                Student feedback and experiences
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant={filterRating === null ? "default" : "outline"}
                  onClick={() => setFilterRating(null)}
                >
                  All
                </Button>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <Button
                    key={rating}
                    size="sm"
                    variant={filterRating === rating ? "default" : "outline"}
                    onClick={() => setFilterRating(rating)}
                  >
                    {rating}★
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredReviews.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No reviews found
              </p>
            ) : (
              filteredReviews.map((review) => {
                const room = rooms.find(r => r.id === review.roomId)
                const reviewer = review.isAnonymous ? null : 
                  rooms.flatMap(r => r.occupants).find(s => s.id === review.studentId)
                
                return (
                  <div key={review.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          {renderStars(review.rating)}
                          <Badge variant="outline">
                            Room {room?.number}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          By {review.isAnonymous ? 'Anonymous' : reviewer?.name || 'Unknown'} • {' '}
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost">
                          <ThumbsUp className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <ThumbsDown className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-sm">{review.comment}</p>
                    )}

                    {Object.keys(review.amenityRatings).length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Amenity Ratings:</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {Object.entries(review.amenityRatings).map(([amenity, rating]) => (
                            <div key={amenity} className="flex items-center justify-between text-xs">
                              <span>{amenity}</span>
                              {renderStars(rating, undefined, 'sm')}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
