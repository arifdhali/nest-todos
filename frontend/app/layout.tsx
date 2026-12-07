import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ReactNode } from "react";

import { defaultMetadata } from "@/lib/seo";

const poppins = Poppins({
    subsets: ['latin'],
    weight: ["300", "400", "500", "600", "700"]
});



export const metadata: Metadata = defaultMetadata;

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html
            lang="en"
            className={`${poppins.className}  h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">

                {children}

            </body>
        </html>
    );
}
