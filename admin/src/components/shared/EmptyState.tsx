import { Inbox } from "lucide-react";

interface EmptyStateProps {
  message?: string;
  minHeight?: string;
}

export default function EmptyState({
  message = "No data found",
  minHeight = "60vh",
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col justify-center items-center text-gray-500"
      style={{ minHeight }}
    >
      <Inbox className="w-10 h-10 mb-3 opacity-60" />
      <p className="text-base font-medium">{message}</p>
    </div>
  );
}
