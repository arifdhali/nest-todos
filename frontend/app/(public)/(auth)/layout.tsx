import { createMetadata, defaultMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Script from "next/script";
import { ReactNode } from "react";



export const metadata: Metadata = createMetadata({
    title: "Authentication",
    description: "Manage your TaskFlow account.",
});

export default function AuthLayout({ children }: { children: ReactNode }) {
    const recaptchaSitekey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY as string;

    return (
        <>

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
        </>
    )
}