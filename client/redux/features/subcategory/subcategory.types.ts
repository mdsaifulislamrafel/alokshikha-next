import { ICategory } from "../category/category.types";
import { Video } from "../video/video.type";

export interface ISubcategory {
  _id: string;
  name: string;
  description: string;
  category: string | ICategory; // ✅ string when referenced, ICategory when populated
  videos?: string[] | Video[]; // ✅ string[] when referenced, Video[] when populated
  createdAt: string;
  updatedAt: string;

}
// export interface ISubcategory {
//   _id: string;
//   name: string;
//   description: string;
//   category: ICategory;
//   videos?: string[];
//   createdAt: string;
//   updatedAt: string;
// }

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