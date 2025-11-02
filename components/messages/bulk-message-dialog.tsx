"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSendBulkMessage } from "@/hooks/mutations";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mail } from "lucide-react";

const bulkMessageSchema = z.object({
  recipientIds: z.array(z.string()).min(1, "Select at least one recipient"),
  subject: z
    .string()
    .min(1, "Subject is required")
    .max(200, "Subject must be less than 200 characters"),
  content: z
    .string()
    .min(1, "Message content is required")
    .max(5000, "Message must be less than 5000 characters"),
});

type BulkMessageInput = z.infer<typeof bulkMessageSchema>;

interface Member {
  id: string;
  fullName: string;
  email: string;
  role?: string;
}

interface BulkMessageDialogProps {
  members: Member[];
  trigger?: React.ReactNode;
}

export function BulkMessageDialog({ members, trigger }: BulkMessageDialogProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const bulkMessageMutation = useSendBulkMessage();

  const form = useForm<BulkMessageInput>({
    resolver: zodResolver(bulkMessageSchema),
    defaultValues: {
      recipientIds: [],
      subject: "",
      content: "",
    },
  });

  const selectedIds = form.watch("recipientIds");

  const filteredMembers = members.filter(
    (member) =>
      member.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleMember = (memberId: string) => {
    const current = form.getValues("recipientIds");
    if (current.includes(memberId)) {
      form.setValue(
        "recipientIds",
        current.filter((id) => id !== memberId)
      );
    } else {
      form.setValue("recipientIds", [...current, memberId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredMembers.length) {
      form.setValue("recipientIds", []);
    } else {
      form.setValue(
        "recipientIds",
        filteredMembers.map((m) => m.id)
      );
    }
  };

  const handleSelectByRole = (role: string) => {
    const roleMembers = members.filter((m) => m.role === role);
    form.setValue(
      "recipientIds",
      roleMembers.map((m) => m.id)
    );
  };

  const onSubmit = async (data: BulkMessageInput) => {
    await bulkMessageMutation.mutateAsync(data);
    form.reset();
    setSearchQuery("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Mail className="mr-2 h-4 w-4" />
            Bulk Message
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Send Bulk Message</DialogTitle>
          <DialogDescription>
            Send a message to multiple members at once.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="recipientIds"
              render={() => (
                <FormItem>
                  <FormLabel>Recipients</FormLabel>
                  <div className="space-y-3">
                    <Input
                      placeholder="Search members..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAll}
                      >
                        {selectedIds.length === filteredMembers.length
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleSelectByRole("coach")}
                      >
                        All Coaches
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleSelectByRole("member")}
                      >
                        All Members
                      </Button>
                    </div>

                    <div className="text-sm text-gray-500">
                      {selectedIds.length} of {filteredMembers.length} selected
                    </div>

                    <ScrollArea className="h-[200px] rounded-md border p-3">
                      <div className="space-y-2">
                        {filteredMembers.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center space-x-3 rounded p-2 hover:bg-gray-50"
                          >
                            <Checkbox
                              checked={selectedIds.includes(member.id)}
                              onCheckedChange={() =>
                                handleToggleMember(member.id)
                              }
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium">
                                {member.fullName}
                              </p>
                              <p className="text-xs text-gray-500">
                                {member.email}
                                {member.role && ` • ${member.role}`}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter message subject" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Type your message here..."
                      className="min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={bulkMessageMutation.isPending}
              >
                {bulkMessageMutation.isPending
                  ? "Sending..."
                  : `Send to ${selectedIds.length} Member${selectedIds.length !== 1 ? "s" : ""}`}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
