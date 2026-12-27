import { Settings } from "lucide-react";
import SettingsForm from "./_form";

export default function SettingsPage() {

    return (
        <div className="p-4 md:p-8">

            <div className="mb-8 flex items-center gap-3">
                <div className="rounded-lg bg-violet-500/10 p-3">
                    <Settings size={24} className="text-violet-600" aria-hidden="true" />
                </div>

                <div>
                    <h1 className="text-2xl font-bold">Account Settings</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Update your name, email address, or password.
                    </p>
                </div>
            </div>
            <SettingsForm />
        </div>



    )
}