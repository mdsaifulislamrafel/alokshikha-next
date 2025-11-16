import ProtectedRoute from "@/provider/ProtectedRoute";


export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
