import { ICategory } from "../category/category.types";

export interface IFilter {
    _id: string;
    className: string;
    description: string;
    subject: string;
    subjectTags?: string[];
    classImage: string;
    categories: ICategory[];
}

export interface IFilterResponse {
    statusCode: number;
    message: string;
    data: IFilter[];
}