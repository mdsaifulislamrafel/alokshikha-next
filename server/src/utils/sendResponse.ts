import  {  Response } from "express"
type TSuccessResponse<T> = {
  success?: boolean
  statusCode: number
  message: string
  token?: string
  data?: T | T[] | null | undefined
  meta?: {
    page: number
    limit: number
    total: number
    pages?: number
    count?: number
  }
}

const sendResponse = <T>(res: Response, responseData: TSuccessResponse<T>) => {
  res.status(responseData.statusCode).json({
    success: responseData.success ?? true,
    statusCode: responseData.statusCode,
    message: responseData.message,
    ...(responseData.token && { token: responseData.token }),
    ...(responseData.data !== undefined && { data: responseData.data }),
    ...(responseData.meta && { meta: responseData.meta }),
  });
};

export default sendResponse;
