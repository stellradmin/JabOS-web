"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Mail, Phone, MessageSquare, User } from "lucide-react";
import { format } from "date-fns";
import {
  createInterventionSchema,
  INTERVENTION_TEMPLATES,
  personalizeTemplate,
  type CreateInterventionInput,
} from "@/lib/validations/churn";
import { createIntervention } from "@/server/actions/churn-actions";
import { toast } from "sonner";

interface InterventionComposerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: {
    member_id: string;
    days_since_last_activity: number;
    users: {
      full_name: string;
      email: string;
      avatar_url?: string;
    };
  };
  onSuccess?: () => void;
}

export function InterventionComposer({
  open,
  onOpenChange,
  member,
  onSuccess,
}: InterventionComposerProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<
    keyof typeof INTERVENTION_TEMPLATES | null
  >(null);
  const [scheduleDate, setScheduleDate] = useState<Date>();
  const [loading, setLoading] = useState(false);

  const form = useForm<CreateInterventionInput>({
    resolver: zodResolver(createInterventionSchema),
    defaultValues: {
      memberId: member.member_id,
      interventionType: "email",
      message: "",
    },
  });

  const handleTemplateChange = (template: keyof typeof INTERVENTION_TEMPLATES) => {
    setSelectedTemplate(template);
    const personalized = personalizeTemplate(template, {
      member_name: member.users.full_name,
      days_since_visit: member.days_since_last_activity,
      gym_name: "Your Gym", // TODO: Get from org context
      booking_link: window.location.origin + "/schedule", // TODO: Dynamic
    });
    form.setValue("message", personalized.body);
  };

  const onSubmit = async (data: CreateInterventionInput) => {
    setLoading(true);
    try {
      const result = await createIntervention(
        data.memberId,
        data.interventionType,
        data.message,
        scheduleDate?.toISOString()
      );

      if (result.error) {
        toast.error("Failed to create intervention", {
          description: result.error,
        });
      } else {
        toast.success("Intervention created successfully", {
          description: scheduleDate
            ? `Scheduled for ${format(scheduleDate, "PPP")}`
            : "Sent immediately",
        });
        onOpenChange(false);
        form.reset();
        setSelectedTemplate(null);
        setScheduleDate(undefined);
        onSuccess?.();
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const getInterventionIcon = (type: string) => {
    switch (type) {
      case "email":
        return <Mail className="h-4 w-4" />;
      case "phone_call":
        return <Phone className="h-4 w-4" />;
      case "coach_message":
      case "in_person_conversation":
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <Mail className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={member.users.avatar_url} />
              <AvatarFallback>
                {member.users.full_name?.charAt(0) || "?"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-bold">Create Intervention</h3>
              <p className="text-sm text-muted-foreground font-normal">
                for {member.users.full_name}
              </p>
            </div>
          </DialogTitle>
          <DialogDescription>
            Send a personalized message to re-engage this member
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Intervention Type */}
            <FormField
              control={form.control}
              name="interventionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Intervention Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select intervention type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="email">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email
                        </div>
                      </SelectItem>
                      <SelectItem value="coach_message">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4" />
                          Coach Message
                        </div>
                      </SelectItem>
                      <SelectItem value="phone_call">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          Phone Call
                        </div>
                      </SelectItem>
                      <SelectItem value="in_person_conversation">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          In-Person Conversation
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose how you want to reach out to this member
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Template Selector */}
            <div className="space-y-2">
              <FormLabel>Message Template (Optional)</FormLabel>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={selectedTemplate === "inactivity_7d" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateChange("inactivity_7d")}
                  className="justify-start"
                >
                  We Miss You (7 days)
                </Button>
                <Button
                  type="button"
                  variant={selectedTemplate === "inactivity_14d" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateChange("inactivity_14d")}
                  className="justify-start"
                >
                  Check-In (14 days)
                </Button>
                <Button
                  type="button"
                  variant={selectedTemplate === "streak_break" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateChange("streak_break")}
                  className="justify-start"
                >
                  Streak Break
                </Button>
                <Button
                  type="button"
                  variant={selectedTemplate === "comeback_offer" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTemplateChange("comeback_offer")}
                  className="justify-start"
                >
                  Comeback Offer
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Select a template to auto-fill the message, or write your own below
              </p>
            </div>

            {/* Message Field */}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Write a personalized message..."
                      className="min-h-[200px] resize-none"
                    />
                  </FormControl>
                  <FormDescription>
                    {field.value.length}/1000 characters
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Schedule Date (Optional) */}
            <div className="space-y-2">
              <FormLabel>Schedule for Later (Optional)</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {scheduleDate ? (
                      format(scheduleDate, "PPP")
                    ) : (
                      <span className="text-muted-foreground">
                        Send immediately
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={scheduleDate}
                    onSelect={setScheduleDate}
                    disabled={(date) =>
                      date < new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                  {scheduleDate && (
                    <div className="p-3 border-t">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setScheduleDate(undefined)}
                        className="w-full"
                      >
                        Clear schedule
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                Leave blank to send immediately, or schedule for a future date
              </p>
            </div>

            {/* Message Preview */}
            {form.watch("message") && (
              <Card className="p-4 bg-muted/50">
                <h4 className="text-sm font-semibold mb-2">Preview</h4>
                <div className="text-sm whitespace-pre-wrap">
                  {form.watch("message")}
                </div>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                  <Badge variant="outline" className="text-xs">
                    {getInterventionIcon(form.watch("interventionType"))}
                    <span className="ml-1 capitalize">
                      {form.watch("interventionType").replace(/_/g, " ")}
                    </span>
                  </Badge>
                  {scheduleDate && (
                    <Badge variant="outline" className="text-xs">
                      <CalendarIcon className="h-3 w-3 mr-1" />
                      {format(scheduleDate, "PP")}
                    </Badge>
                  )}
                </div>
              </Card>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading
                  ? "Sending..."
                  : scheduleDate
                  ? "Schedule Intervention"
                  : "Send Now"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
