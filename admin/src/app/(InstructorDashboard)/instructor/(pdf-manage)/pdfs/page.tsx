"use client";

import { useForm, Controller } from "react-hook-form";
import { useGetSubcategoriesQuery } from "@/redux/features/subcategory/subcategoryApi";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Loader2, Plus, FileText, Trash2, Edit, Eye } from "lucide-react";
import { useDeletePDFMutation, useGetPDFsQuery } from "@/redux/features/pdf/pdfApi";
import Link from "next/link";
import toast from "react-hot-toast";
import { useState } from "react";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";


type FormValues = {
  category: string;
  subcategory: string;
};

const PdfManage = () => {
  const [pdfId, setPdfId] = useState("");
  const [open, setOpen] = useState(false);
  const { control, watch, reset } = useForm<FormValues>({
    defaultValues: { category: "", subcategory: "" },
  });

  const selectedCategory = watch("category");
  const selectedSubcategory = watch("subcategory");

  // RTK Query hooks
    const {
      data: userData,
      isLoading: isUserLoading
    } = useGetCurrentUserQuery();

  const categories = userData?.data?.assignedCategories;
  const { data: subcategories, isLoading: subcategoryLoading } = useGetSubcategoriesQuery();
  const { data: pdfs, isLoading: pdfsLoading, isError, refetch } = useGetPDFsQuery(
    {
      instructorId: userData?.data?._id,
      category: selectedCategory,
      subcategory: selectedSubcategory
    },
    { skip: !selectedCategory || !selectedSubcategory }
  );

  

const [deletePDF, { isLoading: deleting }] = useDeletePDFMutation();

  // Filter subcategories by selected category
  const filteredSubcategories = selectedCategory
    ? subcategories?.filter((sub: any) => sub.category?._id === selectedCategory)
    : [];

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleDelete = (pdfId: string) => {
      setPdfId(pdfId);
      handleOpen();
  }

  const onPdfDelete = async () => {
    
      try {
        await deletePDF(pdfId).unwrap();
        toast.success("PDF deleted successfully!");
        handleClose();
      } catch (err: any) {
        toast.error(err?.data?.message || "Failed to delete PDF");
      }
    
  };

  const formatFileSize = (size: string) => {
    if (!size) return "Unknown size";
    const sizeInBytes = Number.parseFloat(size);
    if (isNaN(sizeInBytes)) return size;
    if (sizeInBytes < 1024) return `${sizeInBytes} B`;
    if (sizeInBytes < 1024 * 1024) return `${(sizeInBytes / 1024).toFixed(2)} KB`;
    return `${(sizeInBytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 md:gap-0">
        <h1 className="text-2xl md:text-3xl font-bold">PDF Management</h1>
        <Link href={"/instructor/create-pdf"}>
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Upload a new PDF
          </Button>
        </Link>
      </div>

      <Card className="p-6 mb-6">
        {/* Category + Subcategory Selects */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Category */}
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    reset({ category: value, subcategory: "" });
                  }}
                  value={field.value}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat: any) => (
                      <SelectItem key={cat._id} value={cat._id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          />

          {/* Subcategory */}
          <Controller
            name="subcategory"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-1">Sub-Category</label>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={!selectedCategory || subcategoryLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Sub-Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSubcategories?.map((sub: any) => (
                      <SelectItem key={sub._id} value={sub._id}>
                        {sub.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          />
        </div>

        {/* Loading / Error / Empty States */}
        {pdfsLoading ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : isError ? (
          <div className="text-red-600 text-center">
            Failed to load pdf
            <Button variant="outline" className="mt-2" onClick={() => refetch()}>
              Try again!
            </Button>
          </div>
        ) : !pdfs || pdfs.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {selectedSubcategory
              ? "No PDF for this sub-category"
              : "Select a category and a sub-category to view PDF"}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead className="text-center">Price</TableHead>
                <TableHead className="text-center">File Size</TableHead>
                <TableHead className="text-center">Upload Date</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pdfs.map((pdf: any) => (
                <TableRow key={pdf._id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="text-red-500 w-4 h-4" />
                      <span className="font-medium">{pdf.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {pdf.description || "N/A"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {pdf.instructor.name || "N/A"}
                    </p>
                  </TableCell>
                  <TableCell className="text-center">
                    {pdf.price ? `${pdf.price} ৳` : "Free"}
                  </TableCell>
                  <TableCell className="text-center">
                    {formatFileSize(pdf.fileSize)}
                  </TableCell>
                  <TableCell className="text-center">
                    {new Date(pdf.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      {/* View */}
                      <a
                        href={pdf.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button size="icon" variant="outline">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </a>

                      {/* Edit */}
                      <Link href={`/instructor/edit-pdf/${pdf._id}`}>
                        <Button size="icon" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>

                      {/* Delete */}
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleDelete(pdf._id)}
                        disabled={deleting}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <ConfirmDeleteModal 
        open={open} 
        close={handleClose}
        onDelete={onPdfDelete} 
        isLoading={deleting} 
      />
    </div>
  );
};

export default PdfManage;
