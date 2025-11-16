"use client";

import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import toast from "react-hot-toast";
import { useDeleteSubcategoryMutation } from "@/redux/features/subcategory/subcategoryApi";
import { ISubcategory } from "@/redux/features/subcategory/subcategory.types";

interface DeleteSubcategoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  subcategory: ISubcategory | null;
}

const DeleteSubcategoryDialog: React.FC<DeleteSubcategoryDialogProps> = ({
  isOpen,
  onClose,
  subcategory,
}) => {
  const [deleteSubcategory, { isLoading }] = useDeleteSubcategoryMutation();

  const handleDelete = async () => {
    if (!subcategory) return;

    try {
      await deleteSubcategory(subcategory._id).unwrap();
      toast.success("Subcategory deleted successfully");
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.error || "Failed to delete subcategory");
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the subcategory "{subcategory?.name}".
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700"
          >
            {isLoading ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteSubcategoryDialog;