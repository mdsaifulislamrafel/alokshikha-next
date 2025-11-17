"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "react-hot-toast";
import {
  useAddTeacherMutation,
  useDeleteTeacherMutation,
  useUpdateTeacherMutation,
  useGetAllTeachersQuery,
} from "@/redux/features/teacher/teacherApi";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";
import LoadingState from "@/components/shared/LoadingState";
import { Inbox, Trash2, Edit } from "lucide-react";

// -------------------- Validation Schema (Create) --------------------
const createTeacherSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  subject: z.string().min(2, "Subject is required"),
  image: z
    .any()
    .refine((file) => file?.length > 0, "Image is required")
    .refine(
      (file) =>
        file &&
        ["image/jpg", "image/jpeg", "image/png", "image/webp"].includes(
          file[0]?.type
        ),
      "Only JPG, JPEG, PNG, or WEBP images are allowed"
    ),
});

// -------------------- Validation Schema (Update) --------------------
const updateTeacherSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  subject: z.string().min(2, "Subject is required"),
  image: z
    .any()
    .optional()
    .refine(
      (file) =>
        !file ||
        file?.length === 0 ||
        ["image/jpg", "image/jpeg", "image/png", "image/webp"].includes(
          file[0]?.type
        ),
      "Only JPG, JPEG, PNG, or WEBP images are allowed"
    ),
});

type IFormValues = z.infer<typeof createTeacherSchema>;
type IUpdateFormValues = z.infer<typeof updateTeacherSchema>;

export default function Teachers() {
  const [teacherId, setTeacherId] = useState("");
  const [openDelete, setOpenDelete] = useState(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState<any>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const { data: teachersRes, isLoading, isError } = useGetAllTeachersQuery();
  const teachers = teachersRes?.data || [];

  const [addTeacher, { isLoading: adding }] = useAddTeacherMutation();
  const [updateTeacher, { isLoading: updating }] = useUpdateTeacherMutation();
  const [deleteTeacher, { isLoading: deleting }] = useDeleteTeacherMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<IFormValues | IUpdateFormValues>({
    resolver: zodResolver(isUpdateMode ? updateTeacherSchema : createTeacherSchema),
  });

  const watchImage = watch("image");

  // Image preview handler
  useEffect(() => {
    if (watchImage && watchImage.length > 0 && watchImage[0]) {
      const file = watchImage[0];
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  }, [watchImage]);

  // Open dialog for adding new teacher
  const openAddDialog = () => {
    setIsUpdateMode(false);
    setCurrentTeacher(null);
    reset();
    setPreview(null);
    setDialogOpen(true);
  };

  // Open dialog for updating teacher
  const openUpdateDialog = (teacher: any) => {
    setIsUpdateMode(true);
    setCurrentTeacher(teacher);
    setValue("name", teacher.name);
    setValue("subject", teacher.subject);
    setPreview(teacher.image);
    setDialogOpen(true);
  };

  // Add Teacher
  const onSubmit = async (data: IFormValues | IUpdateFormValues) => {
    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("subject", data.subject);

      const imageFile = data.image?.[0];
      
      if (isUpdateMode) {
        // Update mode
        if (imageFile instanceof File) {
          formData.append("image", imageFile);
        }
        
        await updateTeacher({ id: currentTeacher._id, data: formData }).unwrap();
        toast.success("Teacher updated successfully");
      } else {
        // Create mode
        if (imageFile instanceof File) {
          formData.append("image", imageFile);
        } else {
          toast.error("Please select a valid image file");
          return;
        }
        
        await addTeacher(formData).unwrap();
        toast.success("Teacher added successfully");
      }

      reset();
      setPreview(null);
      setDialogOpen(false);
      setIsUpdateMode(false);
      setCurrentTeacher(null);
    } catch {
      toast.error(isUpdateMode ? "Failed to update teacher" : "Failed to add teacher");
    }
  };

  // Delete Teacher
  const handleDelete = async (id: string) => {
    setTeacherId(id);
    setOpenDelete(true);
  };

  const onDelete = async () => {
    try {
      await deleteTeacher(teacherId).unwrap();
      toast.success("Teacher deleted successfully");
      setTeacherId("");
      setOpenDelete(false);
    } catch {
      toast.error("Failed to delete teacher");
    }
  };

  // Close dialog handler
  const handleCloseDialog = () => {
    reset();
    setPreview(null);
    setDialogOpen(false);
    setIsUpdateMode(false);
    setCurrentTeacher(null);
  };

  if (isLoading) return <LoadingState />;
  if (isError)
    return (
      <div className="text-center text-red-500 font-semibold mt-10">
        Failed to load teachers
      </div>
    );

  return (
    <div className="p-6 bg-gradient-to-b from-white to-blue-50 min-h-screen rounded-lg">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Teachers</h2>
        <Button onClick={openAddDialog} className="rounded-xl">
          + Add New
        </Button>
      </div>

      {/* Teachers List */}
      {teachers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {teachers.map((teacher) => (
            <Card
              key={teacher._id}
              className="rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-blue-100 bg-white"
            >
              <CardHeader className="flex flex-col items-center mt-3">
                <img
                  src={teacher.image}
                  alt={teacher.name}
                  className="w-24 h-24 object-cover rounded-full border-2 border-blue-200 shadow-sm"
                />
                <CardTitle className="text-lg font-semibold text-gray-800 mt-3 truncate text-center px-2">
                  {teacher.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center text-gray-600 text-sm">
                <p className="mb-2">📘 {teacher.subject}</p>
              </CardContent>
              <CardFooter className="flex justify-center gap-2 pb-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full flex items-center gap-1 px-4"
                  onClick={() => openUpdateDialog(teacher)}
                >
                  <Edit className="w-4 h-4" /> Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="rounded-full flex items-center gap-1 px-4"
                  onClick={() => handleDelete(teacher._id)}
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
          <div className="bg-blue-100 rounded-full p-6 mb-4">
            <Inbox className="w-12 h-12 text-blue-500" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No Teachers Found</h3>
          <p className="text-gray-500 mb-4">
            Add your first teacher to get started.
          </p>
          <Button onClick={openAddDialog}>Add New Teacher</Button>
        </div>
      )}

      {/* -------------------- Add/Update Teacher Dialog -------------------- */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800">
              {isUpdateMode ? "Update Teacher" : "Add New Teacher"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
            <div>
              <Label>Name</Label>
              <Input {...register("name")} placeholder="Enter teacher name" />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <Label>Subject</Label>
              <Input {...register("subject")} placeholder="Enter subject" />
              {errors.subject && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.subject.message}
                </p>
              )}
            </div>

            <div>
              <Label>Image {isUpdateMode && "(Optional)"}</Label>
              <Input type="file" {...register("image")} accept="image/*" />
              {errors.image && (
                <p className="text-red-500 text-sm mt-1">
                  {String(errors.image.message)}
                </p>
              )}
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-24 h-24 object-cover mt-3 rounded-full border-2 border-blue-200"
                />
              )}
            </div>

            <DialogFooter className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={adding || updating}>
                {adding || updating
                  ? isUpdateMode
                    ? "Updating..."
                    : "Adding..."
                  : isUpdateMode
                  ? "Update Teacher"
                  : "Add Teacher"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      {teacherId && openDelete && (
        <ConfirmDeleteModal
          open={openDelete}
          close={() => setOpenDelete(false)}
          onDelete={onDelete}
          isLoading={deleting}
        />
      )}
    </div>
  );
}