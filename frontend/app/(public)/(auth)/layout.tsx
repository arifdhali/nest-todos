import { FullScreenLoader } from "@/components/fullScreenLoader";
import getCurrentUser from "@/lib/get-current-user";
import { createMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Script from "next/script";
import { ReactNode, Suspense } from "react";



export const metadata: Metadata = createMetadata({
    title: "Authentication",
    description: "Manage your TaskFlow account.",
});

export default async function AuthLayout({ children }: { children: ReactNode }) {
    const recaptchaSitekey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY as string;
    const user = await getCurrentUser();
    if (user) {
        redirect("/")
    }
    return (
        <Suspense fallback={<FullScreenLoader />}>
            <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
                <div className="w-full max-w-300">
                    {children}
                </div>
            </div>
            {
                recaptchaSitekey && (
                    <Script
                        src={`https://www.google.com/recaptcha/api.js?render=${recaptchaSitekey}`}
                        strategy="afterInteractive"
                    />
                )
            }
        </Suspense>
    )

}



