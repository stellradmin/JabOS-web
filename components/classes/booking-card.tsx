"use client"

import { useState } from "react"
import { format } from "date-fns"
import { toast } from "sonner"
import { Calendar, Clock, Users, Loader2, CheckCircle } from "lucide-react"

import { bookClass, cancelBooking } from "@/server/actions/class-actions"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ClassInstance {
  id: string
  class_id: string
  start_time: string
  end_time: string
  max_capacity?: number
  status: string
  classes: {
    title: string
    description?: string
    class_type: string
    max_capacity: number
  }
  bookings: Array<{
    id: string
    user_id: string
    status: string
  }>
  _count?: {
    bookings: number
  }
}

interface BookingCardProps {
  classInstance: ClassInstance
  currentUserId: string
  className?: string
}

export function BookingCard({ classInstance, currentUserId, className }: BookingCardProps) {
  const [isBooking, setIsBooking] = useState(false)
  const [isCanceling, setIsCanceling] = useState(false)

  const maxCapacity = classInstance.max_capacity || classInstance.classes.max_capacity
  const confirmedBookings = classInstance.bookings?.filter(b => b.status === "confirmed") || []
  const currentBookingCount = confirmedBookings.length
  const userBooking = classInstance.bookings?.find(b => b.user_id === currentUserId)
  const isBooked = userBooking?.status === "confirmed" || userBooking?.status === "waitlist"
  const isWaitlisted = userBooking?.status === "waitlist"
  const isFull = currentBookingCount >= maxCapacity
  const isPast = new Date(classInstance.start_time) < new Date()
  const spotsLeft = maxCapacity - currentBookingCount

  const classTypeColors: Record<string, string> = {
    technique: "bg-blue-100 text-blue-800",
    sparring: "bg-red-100 text-red-800",
    conditioning: "bg-green-100 text-green-800",
    open_gym: "bg-purple-100 text-purple-800",
    beginners: "bg-yellow-100 text-yellow-800",
    advanced: "bg-orange-100 text-orange-800",
    private: "bg-pink-100 text-pink-800",
  }

  async function handleBook() {
    setIsBooking(true)
    try {
      const result = await bookClass({ classInstanceId: classInstance.id })

      if (result.error) {
        toast.error("Failed to book class", {
          description: result.error,
        })
      } else if (result.waitlisted) {
        toast.success("Added to waitlist", {
          description: "You'll be notified when a spot opens up",
        })
      } else {
        toast.success("Class booked successfully!", {
          description: "See you at the gym",
        })
      }
    } catch (error) {
      toast.error("Something went wrong", {
        description: "Please try again later",
      })
    } finally {
      setIsBooking(false)
    }
  }

  async function handleCancel() {
    if (!userBooking) return

    setIsCanceling(true)
    try {
      const result = await cancelBooking(userBooking.id)

      if (result.error) {
        toast.error("Failed to cancel booking", {
          description: result.error,
        })
      } else {
        toast.success("Booking canceled", {
          description: "Your spot has been released",
        })
      }
    } catch (error) {
      toast.error("Something went wrong", {
        description: "Please try again later",
      })
    } finally {
      setIsCanceling(false)
    }
  }

  return (
    <Card className={cn("hover:shadow-md transition-shadow", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{classInstance.classes.title}</CardTitle>
            {classInstance.classes.description && (
              <p className="text-sm text-gray-500 line-clamp-2">
                {classInstance.classes.description}
              </p>
            )}
          </div>
          <Badge className={classTypeColors[classInstance.classes.class_type] || "bg-gray-100 text-gray-800"}>
            {classInstance.classes.class_type.replace("_", " ")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3 space-y-2">
        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="mr-2 h-4 w-4" />
          {format(new Date(classInstance.start_time), "EEEE, MMMM d, yyyy")}
        </div>

        <div className="flex items-center text-sm text-gray-600">
          <Clock className="mr-2 h-4 w-4" />
          {format(new Date(classInstance.start_time), "h:mm a")} -{" "}
          {format(new Date(classInstance.end_time), "h:mm a")}
        </div>

        <div className="flex items-center text-sm">
          <Users className="mr-2 h-4 w-4" />
          <span className={cn(
            "font-medium",
            isFull ? "text-red-600" : spotsLeft <= 5 ? "text-orange-600" : "text-gray-900"
          )}>
            {currentBookingCount} / {maxCapacity} spots filled
          </span>
          {!isFull && spotsLeft <= 5 && (
            <span className="ml-2 text-xs text-orange-600">
              ({spotsLeft} left)
            </span>
          )}
        </div>

        {isBooked && (
          <div className="flex items-center text-sm text-green-600 font-medium">
            <CheckCircle className="mr-2 h-4 w-4" />
            {isWaitlisted ? "On waitlist" : "You're booked"}
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 border-t">
        {isPast ? (
          <Button disabled className="w-full" variant="outline">
            Class Ended
          </Button>
        ) : isBooked ? (
          <Button
            onClick={handleCancel}
            disabled={isCanceling}
            variant="outline"
            className="w-full"
          >
            {isCanceling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Cancel Booking
          </Button>
        ) : (
          <Button
            onClick={handleBook}
            disabled={isBooking}
            className="w-full"
          >
            {isBooking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isFull ? "Join Waitlist" : "Book Class"}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
