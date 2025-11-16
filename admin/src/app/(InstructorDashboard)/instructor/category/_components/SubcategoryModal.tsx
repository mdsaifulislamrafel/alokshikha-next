"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { ISubcategory } from "@/redux/features/subcategory/subcategory.types";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";
import { 
  useCheckDuplicateSubcategoryQuery, 
  useCreateSubcategoryMutation, 
  useUpdateSubcategoryMutation 
} from "@/redux/features/subcategory/subcategoryApi";
import { SubcategoryFormValues, subcategorySchema } from "@/redux/features/subcategory/Validation.sub";

interface SubcategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  subcategory?: ISubcategory | null;
  preSelectedCategory?: string | null;
  allowedCategories?: string[];
}

const SubcategoryModal: React.FC<SubcategoryModalProps> = ({
  isOpen,
  onClose,
  subcategory,
  preSelectedCategory,
  allowedCategories,
}) => {
  const isEditing = !!subcategory;
  
  const form = useForm<SubcategoryFormValues>({
    resolver: zodResolver(subcategorySchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
    },
  });

  const { data: allCategories = [] } = useGetCategoriesQuery();
  const [createSubcategory, { isLoading: isCreating }] = useCreateSubcategoryMutation();
  const [updateSubcategory, { isLoading: isUpdating }] = useUpdateSubcategoryMutation();

  // Filter categories based on allowedCategories
  const categories = allowedCategories 
    ? allCategories.filter((cat: any) => allowedCategories.includes(cat._id))
    : allCategories;

  const watchedName = form.watch("name");
  const watchedCategory = form.watch("category");

  // Check for duplicate subcategory name
  const { data: duplicateCheck } = useCheckDuplicateSubcategoryQuery(
    {
      categoryId: watchedCategory,
      name: watchedName,
      excludeId: isEditing ? subcategory._id : undefined,
    },
    {
      skip: !watchedName || !watchedCategory || watchedName.length < 2,
    }
  );

  useEffect(() => {
    if (subcategory) {
      form.reset({
        name: subcategory.name,
        description: subcategory.description,
        category: typeof subcategory.category === "object" 
          ? subcategory.category._id 
          : subcategory.category,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        category: preSelectedCategory || "",
      });
    }
  }, [subcategory, preSelectedCategory, form]);

  const onSubmit = async (data: SubcategoryFormValues) => {
    try {
      if (duplicateCheck?.isDuplicate) {
        toast.error("A subcategory with this name already exists in the selected category");
        return;
      }

      if (isEditing) {
        await updateSubcategory({
          id: subcategory._id,
          data,
        }).unwrap();
        toast.success("Subcategory updated successfully");
      } else {
        await createSubcategory(data).unwrap();
        toast.success("Subcategory created successfully");
      }

      form.reset();
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.error || "An error occurred");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Subcategory" : "Create New Subcategory"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={!!preSelectedCategory}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category: any) => (
                        <SelectItem key={category._id} value={category._id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter subcategory name" {...field} />
                  </FormControl>
                  {duplicateCheck?.isDuplicate && (
                    <p className="text-sm text-red-600">
                      A subcategory with this name already exists in the selected category
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter subcategory description"
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isCreating || isUpdating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isCreating || isUpdating || duplicateCheck?.isDuplicate}
              >
                {isCreating || isUpdating
                  ? isEditing
                    ? "Updating..."
                    : "Creating..."
                  : isEditing
                  ? "Update Subcategory"
                  : "Create Subcategory"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default SubcategoryModal;