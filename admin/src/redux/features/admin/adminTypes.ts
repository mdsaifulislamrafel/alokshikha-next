export interface GetUsersParams {
  page: number;
  limit: number;
  search?: string;
  role?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin' | 'instructor';
}

export interface UsersResponse {
    data: {
        users: User[];
      totalPages: number;
  currentPage: number;
  totalUsers: number;
    },
    statusCode: number;
    message: string;
}

export interface UpdateRoleRequest {
  userId: string;
  role: 'user' | 'admin' | 'instructor';
}

export interface ShippingFeeData {
  shippingFee?: number;
  shippingFeeOutside?: number;
  shippingFeeInternational?: number
}