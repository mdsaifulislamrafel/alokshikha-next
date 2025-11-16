export interface IPayment {
    _id: string;
     bankAccountNumber?: string;
  itemId: string;
  paymentMethod:
    | "bKash"
    | "nagad"
    | "rocket"
    | "bank";
  phoneNumber?: string;
  price: number;
  status: "pending" |  "approved" | "shipped" | "processing" | "delivered" | "cancelled" | "rejected";
  transactionId?: string;
  user: string;
  itemType: "course" | "pdf" | "book";
  shippingInfo?: {
    name: string;
    address: string;
    city: string;
    phone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentPayload {
  bankAccountNumber?: string;
  paymentNumber?: string;
  itemId: string;
  paymentMethod:
    | "bkash"
    | "nagad"
    | "rocket"
    | "bank";
  price: number;
  shippingFee: number;
  transactionId?: string;
  itemType: "course" | "pdf" | "book";
  shippingInfo?: {
    address?: string;
    division?: string;
    district?: string;
    city?: string;
    phone?: string;
  };
}

export interface ApiResponse {
    statusCode: number;
    message: string;
    data: IPayment[];
}

export interface ItemTypeResponse {
    success: boolean,
    pagination: {
      totalCount: number,
      totalPages: number,
      currentPage: number,
      hasNextPage: number,
      hasPrevPage: number,
    },
    data: IPayment[],
}