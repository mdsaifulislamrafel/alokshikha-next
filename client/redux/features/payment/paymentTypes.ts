export interface IPayment {
    _id: string;
     bankAccountNumber?: string;
  itemId: {
    _id:string;
  };
  paymentMethod:
    | "bKash"
    | "nagad"
    | "rocket"
    | "bank"
    | "cash";
  phoneNumber?: string;
  price: number;
  status: "pending" | "approved" | "rejected";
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
    | "bank"
    | "cash"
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