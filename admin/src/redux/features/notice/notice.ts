export interface PDFFile {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  data: Buffer;
}

export interface INotice {
  _id: string;
  title: string;
  description: string;
  pdfFile?: PDFFile;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoticeFormData {
  title: string;
  description: string;
  pdfFile?: File | null;
}

export interface UpdateNoticeFormData {
  title?: string;
  description?: string;
  pdfFile?: File | null;
}