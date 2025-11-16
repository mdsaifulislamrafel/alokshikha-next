"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  useAssignCategoryMutation,
  useGetInstructorWithCategoriesQuery,
  useRemoveAssignedCategoryMutation,
} from "@/redux/features/admin/adminApi";
import { useGetUsersQuery } from "@/redux/features/admin/adminApi";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import toast from "react-hot-toast";
import { X, User, Mail, Phone, BookOpen, Loader2 } from "lucide-react";

export default function InstructorProfile() {
  const [selectedInstructorId, setSelectedInstructorId] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Get all instructors
  const { data: instructorRes, isLoading: isLoadingInstructors } =
    useGetUsersQuery({
      role: "instructor",
      page: 0,
      limit: 0,
    });
  const instructors = instructorRes?.data?.users || [];

  // Get all categories
  const { data: categories } = useGetCategoriesQuery();

  // Get selected instructor with categories
  const {
    data: selectedInsRes,
    isLoading,
    refetch,
  } = useGetInstructorWithCategoriesQuery(selectedInstructorId, {
    skip: !selectedInstructorId,
  });
  const selectedInstructor = selectedInsRes?.data;

  // Mutations
  const [assignCategory, { isLoading: isAssigning }] =
    useAssignCategoryMutation();
  const [removeCategory, { isLoading: isRemoving }] =
    useRemoveAssignedCategoryMutation();

  // Handle assign
  const handleAssign = async () => {
    if (!selectedInstructorId || !selectedCategory) return;
    try {
      await assignCategory({
        userId: selectedInstructorId,
        categoryId: selectedCategory,
      }).unwrap();
      toast.success("Category assigned successfully!");
      setSelectedCategory("");
      refetch();
    } catch (error) {
      console.error(error);
      toast.error("Failed to assign category");
    }
  };

  // Handle remove
  const handleRemove = async (categoryId: string) => {
    try {
      await removeCategory({ userId: selectedInstructorId, categoryId }).unwrap();
      toast.success("Category removed successfully!");
      refetch();
    } catch (error) {
      console.error(error);
      toast.error("Failed to remove category");
    }
  };

  if (isLoadingInstructors) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Instructor Management</h1>
        <p className="text-muted-foreground">
          Manage instructor profiles and assigned categories
        </p>
      </div>

      {/* Instructor Selection */}
      <Card className="bg-gradient-to-br from-white to-gray-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Select Instructor
          </CardTitle>
          <CardDescription>
            Choose an instructor to manage their assigned categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedInstructorId}
            onValueChange={setSelectedInstructorId}
          >
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder="Choose an instructor..." />
            </SelectTrigger>
            <SelectContent>
              {instructors.map((ins: any) => (
                <SelectItem key={ins._id} value={ins._id}>
                  {ins.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Instructor Details */}
      {selectedInstructor && (
        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <User className="w-6 h-6" />
                  {selectedInstructor.name}
                </CardTitle>
                <CardDescription>Instructor Profile</CardDescription>
              </div>
              <Badge variant="secondary" className="text-sm">
                {selectedInstructor.role}
              </Badge>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="pt-6 space-y-8">
            {/* Contact Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedInstructor.email || "Not provided"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedInstructor.phone || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            {/* Assigned Categories */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <h3 className="text-lg font-semibold">Assigned Categories</h3>
              </div>
              
              {selectedInstructor.assignedCategories?.length ? (
                <div className="flex flex-wrap gap-3">
                  {selectedInstructor.assignedCategories.map((cat: any) => (
                    <Badge
                      key={cat._id}
                      variant="secondary"
                      className="px-3 py-2 text-sm flex items-center gap-1 group hover:bg-destructive/10 transition-colors"
                    >
                      {cat.name}
                      <button
                        onClick={() => handleRemove(cat._id)}
                        className="ml-1 opacity-70 group-hover:opacity-100 transition-opacity hover:text-destructive"
                        disabled={isRemoving}
                      >
                        <X size={14} />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <BookOpen className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No categories assigned yet</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Add categories using the form below
                  </p>
                </div>
              )}
            </div>

            <Separator />

            {/* Add Category Section */}
            <div className="space-y-4">
              <h4 className="font-medium">Add New Category</h4>
              <div className="flex flex-col sm:flex-row gap-3">
                <Select
                  value={selectedCategory}
                  onValueChange={setSelectedCategory}
                >
                  <SelectTrigger className="flex-1 min-w-[200px]">
                    <SelectValue placeholder="Select a category..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat: any) => (
                      <SelectItem key={cat._id} value={cat._id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleAssign}
                  disabled={!selectedCategory || isAssigning}
                  className="sm:w-auto"
                >
                  {isAssigning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Assigning...
                    </>
                  ) : (
                    "Add Category"
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}