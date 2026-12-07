import { createMetadata, defaultMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { ReactNode } from "react";
export const metadata: Metadata = createMetadata({
    title: "Authentication",
    description: "Manage your TaskFlow account.",
});
export default function AuthLayout({ children }: { children: ReactNode }) {

    return (
        <>

            <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
                <div className="w-full max-w-300">
                    {children}
                </div>
            </div>

        </>
    )
}