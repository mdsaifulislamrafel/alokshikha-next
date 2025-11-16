import { useGetCategoriesQuery } from "../features/category/categoryApi";
import { useAppSelector } from "../hooks"


const useDataHook = () => {
    const {user} = useAppSelector((state) => state.auth);
    const {data: categoriesRes, isLoading: isCategoryLoading, error: isCategoryError} = useGetCategoriesQuery();
    

  return {user,  isCategoryLoading, isCategoryError}
}

export default useDataHook