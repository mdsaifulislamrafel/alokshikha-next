export interface Category {
  _id: string
  name: string
  description: string
  image: string
  price: string
  createdAt: string
  updatedAt: string
  subcategories?: Subcategory[]
  imagePublicId?: string
  searchTags?: string[] // Added searchTags
}

export interface ICategory {
  _id: string
  name: string
  description: string
  image: string
  price: string
  createdAt: string
  updatedAt: string
  subcategories?: Subcategory[]
  imagePublicId?: string
  searchTags?: string[] // Added searchTags
}

export interface Subcategory {
  _id: string
  name: string
  description: string
  category: string
  videos?: Video[]
  createdAt: string
  updatedAt: string
}

export interface Video {
  _id: string
  title: string
  url: string
  subcategory: string
  createdAt: string
  updatedAt: string
}

export interface CategoryApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export interface CategoryInput {
  name: string
  description: string
  image: string
  price: string
  imagePublicId?: string
  searchTags?: string[] // Added searchTags
}

export interface CategoryName {
  data: string[]
}

// Additional interfaces for API calls
export interface CreateCategoryRequest {
  name: string
  description: string
  image: string
  price: string
  imagePublicId?: string
  searchTags?: string[]
}

export interface UpdateCategoryRequest {
  id: string
  data: Partial<CreateCategoryRequest>
}

// For FormData submissions
export interface CategoryFormData {
  name: string
  description: string
  price: string
  image?: File
  searchTags?: string[]
}