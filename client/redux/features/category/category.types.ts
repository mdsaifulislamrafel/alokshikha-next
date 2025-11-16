export interface ICategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  price: string | number;
  searchTags: string[];
  subcategories?: ISubcategory[]; // ✅ populated subcategories
  createdAt: string;
  updatedAt: string;
  // Optional fields for different contexts
  categoryName?: string;
  categoryImage?: string;
}

export interface ISubcategory {
  _id: string;
  name: string;
  description: string;
  category: ICategory;
  videos?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SubcategoryInput {
  name: string;
  description: string;
  category: string;
}

export interface SubcategoryApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface CategoryApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}