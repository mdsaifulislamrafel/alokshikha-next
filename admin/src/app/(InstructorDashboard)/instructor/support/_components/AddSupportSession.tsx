"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateSupportSessionMutation } from "@/redux/features/support/supportApi";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import toast from "react-hot-toast";
import { useState } from "react";

const formSchema = z.object({
  category: z.string().min(1, "Category is required"),
  user: z.string().min(1, "User ID is required"),
  meetingLink: z.string().url("Must be a valid URL"),
  supportStartTime: z.string().min(1, "Start time required"),
  supportEndTime: z.string().min(1, "End time required"),
});

type FormData = z.infer<typeof formSchema>;

export default function AddSupportSession() {
  const { data: userData } = useGetCurrentUserQuery();
  const [open, setOpen] = useState(false); // ✅ state to control modal

  const categories = userData?.data?.assignedCategories || [];
  const [createSession, { isLoading: creating }] =
    useCreateSupportSessionMutation();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      user: userData?.data?._id || "",
      meetingLink: "",
      supportStartTime: "",
      supportEndTime: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createSession({ ...data, isActive: true }).unwrap();
      toast.success("Support session created successfully");

      form.reset();
      setOpen(false); // ✅ auto close modal
    } catch (error: any) {
      console.log(error.data);
      toast.error(
        error.data?.data?.message || "Support session could not be created"
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button onClick={() => setOpen(true)}>Add New</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Support Session</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Category Dropdown */}
          <div>
            <Label>Category</Label>
            <Select
              onValueChange={(value) => form.setValue("category", value)}
              defaultValue={form.getValues("category")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.length > 0 ? (
                  categories.map((cat: any) => (
                    <SelectItem key={cat._id} value={cat._id}>
                      {cat.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>
                    No categories assigned
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* User ID (hidden) */}
          <input type="hidden" {...form.register("user")} />

          {/* Meeting Link */}
          <div>
            <Label>Meeting Link</Label>
            <Input {...form.register("meetingLink")} />
          </div>

          {/* Start & End Time */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Start Time</Label>
              <Input type="time" {...form.register("supportStartTime")} />
            </div>
            <div>
              <Label>End Time</Label>
              <Input type="time" {...form.register("supportEndTime")} />
            </div>
          </div>

          <Button type="submit" className="w-full">
            {creating ? "Creating..." : "Create Session"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
