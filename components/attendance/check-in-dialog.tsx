"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CheckCircle, Loader2, Search } from "lucide-react"

import { checkInMember, bulkCheckIn } from "@/server/actions/attendance-actions"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface Member {
  id: string
  full_name: string
  email: string
  avatar_url?: string
}

interface CheckInDialogProps {
  members: Member[]
  classInstanceId?: string
  children?: React.ReactNode
  onSuccess?: () => void
}

export function CheckInDialog({
  members,
  classInstanceId,
  children,
  onSuccess,
}: CheckInDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])

  const filteredMembers = members.filter((member) =>
    member.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  function toggleMember(memberId: string) {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    )
  }

  function selectAll() {
    setSelectedMembers(filteredMembers.map((m) => m.id))
  }

  function clearSelection() {
    setSelectedMembers([])
  }

  async function handleCheckIn() {
    if (selectedMembers.length === 0) {
      toast.error("No members selected", {
        description: "Please select at least one member to check in",
      })
      return
    }

    setIsLoading(true)
    try {
      if (selectedMembers.length === 1) {
        // Single check-in
        const result = await checkInMember(
          selectedMembers[0],
          classInstanceId,
          "manual"
        )

        if (result.error) {
          toast.error("Failed to check in member", {
            description: result.error,
          })
        } else {
          toast.success("Member checked in successfully")
        }
      } else {
        // Bulk check-in
        const result = await bulkCheckIn(
          selectedMembers,
          classInstanceId,
          "manual"
        )

        if (result.error) {
          toast.error("Failed to check in members", {
            description: result.error,
          })
        } else {
          toast.success(`${selectedMembers.length} members checked in successfully`)
        }
      }

      setOpen(false)
      setSelectedMembers([])
      setSearchQuery("")
      onSuccess?.()
    } catch (error) {
      toast.error("Something went wrong", {
        description: "Please try again later",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <CheckCircle className="mr-2 h-4 w-4" />
            Check In
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Check In Members</DialogTitle>
          <DialogDescription>
            Select members to check in to the gym
            {classInstanceId && " for this class"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Bulk actions */}
          {filteredMembers.length > 0 && (
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>
                {selectedMembers.length} of {filteredMembers.length} selected
              </span>
              <div className="space-x-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={selectAll}
                >
                  Select All
                </Button>
                {selectedMembers.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearSelection}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Member list */}
          <ScrollArea className="flex-1 -mx-6 px-6">
            {filteredMembers.length === 0 ? (
              <div className="py-8 text-center text-gray-500">
                {searchQuery
                  ? "No members found"
                  : "No members available"}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredMembers.map((member) => (
                  <label
                    key={member.id}
                    className={cn(
                      "flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors",
                      selectedMembers.includes(member.id)
                        ? "bg-blue-50 border-blue-300"
                        : "hover:bg-gray-50 border-gray-200"
                    )}
                  >
                    <Checkbox
                      checked={selectedMembers.includes(member.id)}
                      onCheckedChange={() => toggleMember(member.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {member.full_name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {member.email}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleCheckIn}
            disabled={isLoading || selectedMembers.length === 0}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Check In ({selectedMembers.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
