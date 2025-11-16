"use client"

import Banner from "@/components/banner/Banner";
import LoadingState from "@/components/shared/LoadingState";
import { useGetCategoriesQuery } from "@/redux/features/category/categoryApi";

export default function AdminBanner() {
    const {data: categories, isLoading} = useGetCategoriesQuery();
    
    if(isLoading){
        <LoadingState />
    }

  return (
    <>
        <Banner categories={categories}/>
    </>
  )
}
