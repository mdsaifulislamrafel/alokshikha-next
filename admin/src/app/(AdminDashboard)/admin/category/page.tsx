"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Category } from "@/redux/features/category/category.types"
import CategoryList from "./_components/category-list"
import CategoryForm from "./_components/category-form"

export default function CategoryManagement() {
  const [activeTab, setActiveTab] = useState("list")
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const handleCreateNew = () => {
    setEditingCategory(null)
    setActiveTab("form")
  }

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setActiveTab("form")
  }

  const handleFormSuccess = () => {
    setActiveTab("list")
    setEditingCategory(null)
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Category Management
          </h1>
          <p className="text-muted-foreground mt-2 text-sm sm:text-base">
            Manage your product categories and subcategories
          </p>
        </div>
        <div className="flex justify-center sm:justify-end">
          <Button
            onClick={handleCreateNew}
            className="flex items-center gap-2 w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full"
      >
        <TabsList className="grid grid-cols-2 sm:max-w-md w-full mx-auto sm:mx-0">
          <TabsTrigger value="list">Categories</TabsTrigger>
          <TabsTrigger value="form">
            {editingCategory ? "Edit Category" : "Add Category"}
          </TabsTrigger>
        </TabsList>

        {/* Category List */}
        <TabsContent value="list" className="mt-6">
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">All Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryList onEdit={handleEdit} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Category Form */}
        <TabsContent value="form" className="mt-6">
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">
                {editingCategory ? "Edit Category" : "Create New Category"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryForm category={editingCategory} onSuccess={handleFormSuccess} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}