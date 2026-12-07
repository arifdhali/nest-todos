"use client";
import { useEffect, useState } from "react";
export default function CurrentYear() {
    const [year, setYear] = useState<any>(null);

    useEffect(() => {
        setYear(new Date().getFullYear());
    }, []);

    return <>{year ?? "..."}</>;
}