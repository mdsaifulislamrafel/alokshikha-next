export interface ITeacher {
  _id: string;
  name: string;
  subject: string;
  image: string;
}

export interface TeacherApiResponse{
    statusCode: number;
    message: string;
    data: ITeacher[];
}


export interface ICreateTeacher {
  name: string;
  subject: string;
  image: File | string;
}

export interface IUpdateTeacher {
  name?: string;
  subject?: string;
  image?: File | string;
}