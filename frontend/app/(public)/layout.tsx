import { ReactNode } from "react";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import getCurrentUser, { User } from "@/lib/get-current-user";
import AuthUserSync from "@/components/shared/AuthUserSync";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const user: User | null = await getCurrentUser();

  return (
    <>
      <AuthUserSync user={user} />
      <Header />
      {children}
      <Footer />
    </>
  );

}

