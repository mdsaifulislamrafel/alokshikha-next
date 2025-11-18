export interface Books {
  _id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  imagePublicId?: string;
  category?: string; 
}

export interface BookApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: Books[];
}
