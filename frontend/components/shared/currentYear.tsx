"use cache"

import { Suspense } from "react";

export default async function CurrentYear() {
    return <>
        <Suspense fallback={"..."}>
            {new Date().getFullYear()}
        </Suspense>
    </>
}