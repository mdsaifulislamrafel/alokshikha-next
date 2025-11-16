export interface ICategory {
  _id: string;
  name: string;
  description: string;
  subcategories?: string[];
  createdAt: string;
  updatedAt: string;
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