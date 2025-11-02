"use client"

import { useState } from "react"
import { LayoutGrid, List } from "lucide-react"

import { BookingCard } from "@/components/classes/booking-card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface ClassInstance {
  id: string
  class_id: string
  start_time: string
  end_time: string
  status: string
  max_capacity?: number
  total_bookings?: number
  total_attended?: number
  classes: {
    id: string
    title: string
    description?: string
    class_type: string
    duration_minutes?: number
    max_capacity: number
  }
  coach?: {
    id: string
    full_name: string
    email: string
  }
  bookings?: Array<{
    id: string
    user_id: string
    status: string
  }>
}

interface ScheduleViewProps {
  classInstances: ClassInstance[]
  currentUserId: string
  userRole: "owner" | "coach" | "member"
}

const statusVariantMap: Record<string, "secondary" | "warning" | "success" | "destructive"> = {
  scheduled: "secondary",
  in_progress: "warning",
  completed: "success",
  canceled: "destructive",
}

export function ScheduleView({ classInstances, currentUserId, userRole }: ScheduleViewProps) {
  const [view, setView] = useState<"table" | "grid">(
    userRole === "member" ? "grid" : "table"
  )

  return (
    <div className="space-y-4">
      {/* View toggle */}
      <div className="flex justify-end">
        <div className="inline-flex rounded-md shadow-sm" role="group">
          <Button
            type="button"
            variant={view === "table" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("table")}
            className={cn(
              "rounded-r-none",
              view === "table" && "z-10"
            )}
          >
            <List className="h-4 w-4 mr-2" />
            Table
          </Button>
          <Button
            type="button"
            variant={view === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("grid")}
            className={cn(
              "rounded-l-none -ml-px",
              view === "grid" && "z-10"
            )}
          >
            <LayoutGrid className="h-4 w-4 mr-2" />
            Cards
          </Button>
        </div>
      </div>

      {/* Table view */}
      {view === "table" && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Coach</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Bookings</TableHead>
              <TableHead>Attendance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classInstances.map((instance) => {
              const bookings = instance.bookings ?? []
              const confirmed = bookings.filter((b) => b.status === "confirmed").length
              const waitlist = bookings.filter((b) => b.status === "waitlist").length
              const canceled = bookings.filter((b) => b.status === "canceled").length

              return (
                <TableRow key={instance.id}>
                  <TableCell className="text-sm text-zinc-600">
                    <div className="flex flex-col">
                      <span>{formatDate(instance.start_time, "long")}</span>
                      <span className="text-xs text-zinc-500">
                        Ends {formatDate(instance.end_time, "short")}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-zinc-900">
                        {instance.classes?.title}
                      </span>
                      <span className="text-xs capitalize text-zinc-500">
                        {instance.classes?.class_type?.replace("_", " ")} •{" "}
                        {instance.classes?.duration_minutes ?? 60} mins
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-zinc-600">
                    {instance.coach?.full_name ?? "Unassigned"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={statusVariantMap[instance.status] ?? "secondary"}
                      className="capitalize"
                    >
                      {instance.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-zinc-600">
                    <div className="flex flex-col text-xs text-zinc-500">
                      <span className="text-sm text-zinc-900">
                        {confirmed} / {instance.max_capacity ?? instance.classes.max_capacity}
                      </span>
                      {waitlist ? <span>{waitlist} waitlisted</span> : null}
                      {canceled ? <span>{canceled} canceled</span> : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-zinc-600">
                    {instance.total_attended ?? 0} checked in
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}

      {/* Grid view */}
      {view === "grid" && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classInstances.map((instance) => (
            <BookingCard
              key={instance.id}
              classInstance={{ ...instance, bookings: instance.bookings || [] }}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  )
}
