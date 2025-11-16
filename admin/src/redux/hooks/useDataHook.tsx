import { useGetCurrentUserQuery } from "../features/auth/authApi";


const useDataHook = () => {
   const { data: userData, isLoading: userLoading } = useGetCurrentUserQuery();
   const currentUser = userData?.data;
  const assignedCategories = userData?.data?.assignedCategories || [];

  return { currentUser, assignedCategories, userLoading };
};

export default useDataHook;
