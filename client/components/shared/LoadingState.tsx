import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
}

export default function LoadingState({
  message = "Loading...",
}: LoadingStateProps) {
  return (
   <div className="flex items-center justify-center">
      <div className="flex flex-col items-center pt-32">
        <div className="w-16 h-16 border-8 border-dashed rounded-full animate-spin border-blue-600"></div>
        <span className="mt-4 text-lg font-medium text-blue-600">{message}</span>
      </div>
    </div>
  );
}
