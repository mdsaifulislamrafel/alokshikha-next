"use client";

import Banner from "@/components/banner/Banner";
import LoadingState from "@/components/shared/LoadingState";
import { ICategory } from "@/redux/features/category/category.types";
import useDataHook from "@/redux/hooks/useDataHook";

export default function InstructorBanner() {
  const { assignedCategories, userLoading } = useDataHook();
  if (userLoading) {
    <LoadingState />;
  }

  return (
    <>
      <Banner categories={assignedCategories} />
    </>
  );
}
