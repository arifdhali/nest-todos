import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ReactNode, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner"
import { defaultMetadata } from "@/lib/seo";
import Script from "next/script";
import { FullScreenLoader } from "@/components/fullScreenLoader";
import { AuthProvider } from "@/context/auth-context";

const poppins = Poppins({
    subsets: ['latin'],
    weight: ["300", "400", "500", "600", "700"]
});



export const metadata: Metadata = defaultMetadata;

export default async function RootLayout({ children }: { children: ReactNode }) {
    const recaptchaSitekey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY as string;

    return (
        <html
            lang="en"
            className={`${poppins.className}  h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <Suspense fallback={<FullScreenLoader />}>
                    <RootLayoutProvider>
                        {children}
                    </RootLayoutProvider>
                </Suspense>
                <Toaster
                    position="top-center"
                    swipeDirections={["left", "right"]}
                    toastOptions={{
                        classNames: {
                            toast: "rounded-xl border shadow-lg px-4 py-3",
                            title: "font-semibold text-sm",
                            description: "text-sm opacity-80",

                            success:
                                "!bg-emerald-50 !border-emerald-200 !text-emerald-800 dark:!bg-emerald-950 dark:!border-emerald-800 dark:!text-emerald-200",

                            error:
                                "!bg-red-50 !border-red-200 !text-red-800 dark:!bg-red-950 dark:!border-red-800 dark:!text-red-200",

                            warning:
                                "!bg-amber-50 !border-amber-200 !text-amber-800 dark:!bg-amber-950 dark:!border-amber-800 dark:!text-amber-200",

                            info:
                                "!bg-blue-50 !border-blue-200 !text-blue-800 dark:!bg-blue-950 dark:!border-blue-800 dark:!text-blue-200",
                        },
                    }}
                />

                {
                    recaptchaSitekey && (
                        <Script
                            src={`https://www.google.com/recaptcha/api.js?render=${recaptchaSitekey}`}
                            strategy="afterInteractive"
                        />
                    )
                }
            </body>
        </html >
    );
}

async function RootLayoutProvider({ children }: { children: ReactNode }) {
    return (
        <AuthProvider>
            {children}
        </AuthProvider>

    )
}