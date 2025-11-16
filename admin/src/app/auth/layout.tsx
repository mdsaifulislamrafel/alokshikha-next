import AuthGuard from "@/provider/AuthGuard";


export default function AuthLayout({ children }: {children: React.ReactNode}) {
  return <AuthGuard>{children}</AuthGuard>;
}
