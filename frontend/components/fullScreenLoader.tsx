import { Spinner } from "@/components/ui/spinner";

export function FullScreenLoader({ label = "Loading..." }: { label?: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-xs"
        >
            <Spinner className="size-8 text-primary" />
            <p className="text-sm text-muted-foreground">{label}</p>
        </div>
    );
}
