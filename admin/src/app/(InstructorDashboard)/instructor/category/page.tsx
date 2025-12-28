"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ISubcategory } from "@/redux/features/subcategory/subcategory.types";
import { useGetSubcategoriesQuery } from "@/redux/features/subcategory/subcategoryApi";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi"; // ✅ এই import যোগ করুন
import { Edit, MoreHorizontal, Plus, Search, Trash2 } from "lucide-react";
import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import SubcategoryModal from "./_components/SubcategoryModal";
import DeleteSubcategoryDialog from "@/app/(AdminDashboard)/admin/subcategory/_components/DeleteSubcategory";

const InstructorSubcategoriesPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSubcategory, setSelectedSubcategory] = useState<ISubcategory | null>(null);
  const [preSelectedCategory, setPreSelectedCategory] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // ✅ RTK Query দিয়ে current user fetch করুন
  const { data: userData, isLoading: isUserLoading } = useGetCurrentUserQuery();
  const assignedCategories = userData?.data?.assignedCategories || [];

  // Get all subcategories
  const {
    data: allSubcategories = [],
    isLoading,
    error,
  } = useGetSubcategoriesQuery();

  // Get assigned category IDs
  const assignedCategoryIds = useMemo(() => {
    return assignedCategories.map((cat: any) => cat._id);
  }, [assignedCategories]);

  // Filter subcategories that belong to instructor's assigned categories
  const instructorSubcategories = useMemo(() => {
    return allSubcategories.filter((subcategory: ISubcategory) => {
      const categoryId = typeof subcategory.category === "object" 
        ? subcategory.category._id 
        : subcategory.category;
      return assignedCategoryIds.includes(categoryId);
    });
  }, [allSubcategories, assignedCategoryIds]);

  // Count subcategories for each category
  const subcategoryCountByCategory = useMemo(() => {
    const counts: { [key: string]: number } = {};
    instructorSubcategories.forEach((sub: ISubcategory) => {
      const categoryId = typeof sub.category === "object" 
        ? sub.category._id 
        : sub.category;
      counts[categoryId] = (counts[categoryId] || 0) + 1;
    });
    return counts;
  }, [instructorSubcategories]);

  // Filter subcategories based on search term and category filter
  const filteredSubcategories = useMemo(() => {
    return instructorSubcategories.filter((subcategory: ISubcategory) => {
      const categoryId = typeof subcategory.category === "object" 
        ? subcategory.category._id 
        : subcategory.category;
      
      const matchesSearch = subcategory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (typeof subcategory.category === "object" &&
          subcategory.category.name.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = selectedCategoryFilter === "all" || categoryId === selectedCategoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  }, [instructorSubcategories, searchTerm, selectedCategoryFilter]);

  const handleEdit = (subcategory: ISubcategory) => {
    setSelectedSubcategory(subcategory);
    setPreSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleDelete = (subcategory: ISubcategory) => {
    setSelectedSubcategory(subcategory);
    setIsDeleteDialogOpen(true);
  };

  const handleCreateForCategory = (categoryId: string) => {
    setSelectedSubcategory(null);
    setPreSelectedCategory(categoryId);
    setIsModalOpen(true);
  };

  const handleCreateGeneral = () => {
    setSelectedSubcategory(null);
    setPreSelectedCategory(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSubcategory(null);
    setPreSelectedCategory(null);
  };

  // ✅ User loading state যোগ করুন
  if (isLoading || isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error) {
    toast.error("Failed to fetch subcategories");
  }

  return (
    <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Assigned Categories Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assignedCategories.map((category: any) => (
          <Card key={category._id} className="overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-blue-500 to-purple-600 relative">
              {category.image && (
                <img 
                  src={category.image} 
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <CardContent className="pt-4">
              <h3 className="font-bold text-lg mb-2">{category.name}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {category.description}
              </p>
              <div className="flex items-center justify-between">
                <Badge variant="secondary">
                  {subcategoryCountByCategory[category._id] || 0} subcategories
                </Badge>
                <Button
                  size="sm"
                  onClick={() => handleCreateForCategory(category._id)}
                  className="flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" />
                  Add Sub
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subcategories Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-xl sm:text-2xl font-bold">
              My Subcategories
            </CardTitle>
            <Button
              onClick={handleCreateGeneral}
              className="flex items-center gap-2 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add Subcategory
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search subcategories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="px-3 py-2 border rounded-md bg-white"
            >
              <option value="all">All Categories</option>
              {assignedCategories.map((category: any) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategories Table */}
          <div className="rounded-md border overflow-x-auto">
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Videos</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubcategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      No subcategories found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubcategories.map((subcategory: ISubcategory) => (
                    <TableRow key={subcategory._id}>
                      <TableCell className="font-medium">
                        {subcategory.name}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {subcategory.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {typeof subcategory.category === "object"
                            ? subcategory.category.name
                            : subcategory.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {subcategory.videos?.length || 0} videos
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(subcategory.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(subcategory)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(subcategory)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <SubcategoryModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        subcategory={selectedSubcategory}
        preSelectedCategory={preSelectedCategory}
        allowedCategories={assignedCategoryIds}
      />

      <DeleteSubcategoryDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        subcategory={selectedSubcategory}
      />
    </div>
  );
};

export default InstructorSubcategoriesPage;