import type { Document, Types } from "mongoose"
import type { Request } from "express"
import { IUser } from "../interface/user.interface"



export interface ISubSubCategory {
  _id?: Types.ObjectId
  subSubCategoryName: string
  subSubCategoryImage: string
}

export interface ISubCategory {
  _id?: Types.ObjectId
  subCategoryName: string
  subCategoryImage: string
  subSubCategory: ISubSubCategory[]
}

export interface ICategory extends Document {
  _id: Types.ObjectId
  categoryName: string
  subCategory: ISubCategory[]
  categoryImage: string
  createdAt: Date
  updatedAt: Date
}

export interface IProduct extends Document {
  _id: Types.ObjectId
  productName: string
  productCategory: Types.ObjectId
  productSubCategory: Types.ObjectId
  productSubSubCategory?: Types.ObjectId
  OwnerId: Types.ObjectId
  OwnerName: string
  productOriginalPrice: number
  productPrice: number
  productDiscount?: number
  productDescription: string
  productColors: string[]
  productSizes: string[]
  productImages: string[]
  productDetails: string[],
  productTags: string[],
  faqs: IFAQ[]
  reviews: IReview[]
  remainingProducts: number
  sales: number
  productRating: number
  video?: string
  quantity?: string
  createdAt: Date
  updatedAt: Date
}

export interface IFAQ {
  question: string
  answer: string
}

export interface IReview {
  name: string
  email: string
  stars: number
  text: string
  date: string
  userPhoto: string
}

export interface IOrderItem {
  productName: string
  productCategory: string
  productId: Types.ObjectId
  description?: string
  quantity: number
  price: number
  calculatedPrice: number
  image: string
  size?: string
  color?: string
  OwnerId: Types.ObjectId
}

export interface IDeliveryAddress {
  division: string
  district: string
  addressDetails: string
}

export interface IOrder extends Document {
  _id: Types.ObjectId
  customerName: string
  customerEmail: string
  customerId: Types.ObjectId
  phone: string
  cuopon?: string
  items: IOrderItem[]
  totalPrice: number
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  paymentMethod: "cash" | "card" | "ssl"
  paymentNumber?: string
  paymentStatus: "unpaid" | "paid"
  transaction_id?: string
  deliveryAddress: IDeliveryAddress
  createdAt: Date
  updatedAt: Date
}

export interface IWishList extends Document {
  _id: Types.ObjectId
  customerId: Types.ObjectId
  products: any[]
  createdAt: Date
  updatedAt: Date
}

export interface IShippingFee extends Document {
  _id: Types.ObjectId
  shippingFee: number
  shippingFeeOutside: number
  shippingFeeInternational: number
}


export interface AuthenticatedRequest extends Request {
  id?: string;
  user?: IUser;
}

export interface AuthenticatedRequestByRole extends Request {
  users?: IUser
  role?: string
}

export interface EmailData {
  email: string
  subject: string
  html: string
}

export interface JWTPayload {
  id: string
  name: string
  email?: string
  phone?: string
}

export interface GoogleUserData {
  email: string
  name: string
  picture: string
}

export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  count: number
  total: number
  page: number
  pages: number
}
