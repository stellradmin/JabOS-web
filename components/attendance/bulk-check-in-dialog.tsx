"use client";

import { useState } from "react";
import { useBulkCheckIn } from "@/hooks/mutations";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { UserCheck } from "lucide-react";

interface Member {
  id: string;
  fullName: string;
  email: string;
}

interface BulkCheckInDialogProps {
  members: Member[];
  classInstanceId?: string;
  trigger?: React.ReactNode;
}

export function BulkCheckInDialog({
  members,
  classInstanceId,
  trigger,
}: BulkCheckInDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const bulkCheckInMutation = useBulkCheckIn();

  const filteredMembers = members.filter(
    (member) =>
      member.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleMember = (memberId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMembers.length === filteredMembers.length) {
      setSelectedMembers([]);
    } else {
      setSelectedMembers(filteredMembers.map((m) => m.id));
    }
  };

  const handleSubmit = async () => {
    if (selectedMembers.length === 0) return;

    await bulkCheckInMutation.mutateAsync({
      userIds: selectedMembers,
      classInstanceId,
    });

    setSelectedMembers([]);
    setSearchQuery("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <UserCheck className="mr-2 h-4 w-4" />
            Bulk Check In
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Bulk Check In Members</DialogTitle>
          <DialogDescription>
            Select members to check in. Selected members will be marked as
            attended.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Search members by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
            >
              {selectedMembers.length === filteredMembers.length
                ? "Deselect All"
                : "Select All"}
            </Button>
            <span className="text-sm text-gray-500">
              {selectedMembers.length} of {filteredMembers.length} selected
            </span>
          </div>

          <ScrollArea className="h-[300px] rounded-md border p-4">
            <div className="space-y-3">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center space-x-3 rounded-lg border p-3 hover:bg-gray-50"
                  >
                    <Checkbox
                      checked={selectedMembers.includes(member.id)}
                      onCheckedChange={() => handleToggleMember(member.id)}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{member.fullName}</p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-sm text-gray-500">
                  No members found
                </p>
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              selectedMembers.length === 0 || bulkCheckInMutation.isPending
            }
          >
            {bulkCheckInMutation.isPending
              ? "Checking In..."
              : `Check In ${selectedMembers.length} Member${selectedMembers.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
