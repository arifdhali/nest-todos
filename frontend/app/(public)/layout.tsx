import { ReactNode } from "react";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";





export default function PublicLayout({ children }: { children: ReactNode }) {
  console.log(process.env.NEXT_SERVER_API_URL)
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
