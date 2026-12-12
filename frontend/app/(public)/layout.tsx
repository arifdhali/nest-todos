import { ReactNode, Suspense } from "react";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { AuthProvider } from "@/context/auth-context";
import { redirect } from "next/navigation";
import getCurrentUser, { User } from "@/lib/get-current-user";
import { FullScreenLoader } from "@/components/fullScreenLoader";





export default function PublicLayout({ children }: { children: ReactNode }) {
  console.log(process.env.NEXT_SERVER_API_URL)
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <AuthenticatedLayout>
        {children}
      </AuthenticatedLayout>
    </Suspense>
  );
}



async function AuthenticatedLayout({ children }: { children: ReactNode }) {

  const user: User = await getCurrentUser();

  // if (!user) {
  //   redirect("/login")
  // }

  return (
    <AuthProvider initialUser={user}>
      <Header />
      {children}
      <Footer />
    </AuthProvider>
  )

}

