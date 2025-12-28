"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Textarea } from "@/components/ui/textarea";
import { Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import LoadingState from "@/components/shared/LoadingState";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";
import {
  useCreateFilterMutation,
  useDeleteFilterMutation,
  useGetFiltersQuery,
  useUpdateFilterMutation,
} from "@/redux/features/filter/filterApi";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";

const filterSchema = z.object({
  className: z.string().min(1, "Class name is required"),
  description: z.string().optional(),
  subject: z.string().min(1, "Subject is required"),
  subjectTags: z.string().optional(),
  classImage: z.any().optional(),
  categories: z.array(z.string()).nonempty("At least one category is required"),
});

type FilterFormData = z.infer<typeof filterSchema>;

export default function Filters() {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<any>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [filterId, setFilterId] = useState("");

  const { data: filterRes, isLoading: filterLoading } = useGetFiltersQuery();
  const [createFilter, { isLoading: creating }] = useCreateFilterMutation();
  const [updateFilter, { isLoading: updating }] = useUpdateFilterMutation();
  const [deleteFilter, { isLoading: deleting }] = useDeleteFilterMutation();
  const { data: categories, isLoading: categoryLoading } = useGetCategoriesQuery();

  const filters = filterRes?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FilterFormData>({
    resolver: zodResolver(filterSchema),
  });

  // ✅ Handle Edit
  const handleEdit = (filter: any) => {
    setIsEditing(true);
    setSelectedFilter(filter);

    let parsedTags = "";
    if (Array.isArray(filter.subjectTags)) {
      parsedTags = filter.subjectTags.join(", ");
    } else {
      try {
        const parsed = JSON.parse(filter.subjectTags);
        parsedTags = Array.isArray(parsed) ? parsed.join(", ") : filter.subjectTags || "";
      } catch {
        parsedTags = filter.subjectTags || "";
      }
    }

    reset({
      className: filter.className,
      description: filter.description || "",
      subject: filter.subject,
      subjectTags: parsedTags,
      categories: filter.categories?.map((cat: any) => cat._id) || [],
    });

    setOpen(true);
  };

  // ✅ Handle Create New
  const handleCreateNew = () => {
    setIsEditing(false);
    setSelectedFilter(null);
    reset({
      className: "",
      description: "",
      subject: "",
      subjectTags: "",
      classImage: undefined,
      categories: [],
    });
    setOpen(true);
  };

  // ✅ Handle Submit
  const onSubmit = async (data: FilterFormData) => {
    const formData = new FormData();
    formData.append("className", data.className);
    if (data.description) formData.append("description", data.description);
    formData.append("subject", data.subject);
    if (data.subjectTags)
      formData.append(
        "subjectTags",
        JSON.stringify(
          data.subjectTags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        )
      );
    if (data.classImage && data.classImage[0]) {
      formData.append("classImage", data.classImage[0]);
    }
    data.categories.forEach((cat) => formData.append("categories", cat));

    try {
      if (isEditing && selectedFilter?._id) {
        await updateFilter({ id: selectedFilter._id, data: formData }).unwrap();
        toast.success("Filter updated successfully");
      } else {
        await createFilter(formData).unwrap();
        toast.success("Filter created successfully");
      }
      reset();
      setOpen(false);
      setIsEditing(false);
      setSelectedFilter(null);
    } catch (error) {
      console.error(error);
      toast.error("Operation failed");
    }
  };

  // ✅ Handle Delete
  const handleDelete = (id: string) => {
    setFilterId(id);
    setOpenDelete(true);
  };

  const onDelete = async () => {
    try {
      await deleteFilter(filterId).unwrap();
      toast.success("Filter deleted successfully");
      setOpenDelete(false);
    } catch (error: any) {
      console.log(error.data);
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="p-4">
      {/* ✅ Create / Edit Dialog */}
      <Dialog
        open={open}
        onOpenChange={(val) => {
          if (!val) {
            setIsEditing(false);
            setSelectedFilter(null);
            reset();
          }
          setOpen(val);
        }}
      >
        <DialogTrigger asChild>
          <Button onClick={handleCreateNew}>Create a Class</Button>
        </DialogTrigger>

        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Filter" : "Create Filter"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="className">Class Name</Label>
              <Input id="className" {...register("className")} />
              {errors.className && (
                <p className="text-red-500 text-sm mt-1">{errors.className.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" {...register("description")} />
            </div>

            <div>
              <Label htmlFor="subject">Subject Class ( SSC, HSC, JOB, ADMISSION etc. )</Label>
              <Input id="subject" {...register("subject")} />
              {errors.subject && (
                <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="subjectTags">Subject Tags (comma separated)</Label>
              <Input id="subjectTags" {...register("subjectTags")} />
            </div>

            <div>
              <Label htmlFor="categories">Select Categories</Label>
              {categoryLoading ? (
                <p>Loading categories...</p>
              ) : (
                <select
                  multiple
                  id="categories"
                  {...register("categories")}
                  className="w-full border rounded-md p-2"
                >
                  {categories?.map((cat: any) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}
              {errors.categories && (
                <p className="text-red-500 text-sm mt-1">{errors.categories.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="classImage">Class Image</Label>
              <Input id="classImage" type="file" accept="image/*" {...register("classImage")} />
            </div>

            <Button type="submit" disabled={creating || updating} className="w-full">
              {creating || updating
                ? isEditing
                  ? "Updating..."
                  : "Creating..."
                : isEditing
                ? "Update Classes"
                : "Create Classes"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ✅ Filters List */}
      <div className="mt-6">
        {filterLoading ? (
          <LoadingState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filters.map((filter: any) => (
              <div
                key={filter._id}
                className="border rounded-lg p-4 shadow-sm bg-white relative group transition hover:shadow-md"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{filter.className}</h3>
                    <p className="text-sm text-gray-500">{filter.subject}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(filter)}
                      className="p-1 rounded-md hover:bg-blue-100"
                    >
                      <Edit size={18} className="text-blue-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(filter._id)}
                      className="p-1 rounded-md hover:bg-red-100"
                    >
                      <Trash2 size={18} className="text-red-600" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-600 mt-1">
                  Categories:{" "}
                  {filter.categories?.map((cat: any) => cat.name).join(", ") || "N/A"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✅ Delete Confirmation */}
      {filterId && openDelete && (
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
