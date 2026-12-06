import React from 'react'
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar";
import { TrashIcon } from 'lucide-react';

const UserChip = ({ name }: { name: string }) => {
    return (

        <div key={name} className="flex group h-10 relative items-center gap-2 overflow-clip shadow px-2  rounded-md">
            <Avatar>
                <AvatarImage
                    src="https://github.com/shadcn.png"
                    alt={name}
                />
                <AvatarFallback>
                    {name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
                <AvatarBadge className="bg-green-600 dark:bg-green-800" />
            </Avatar>

            <span className="text-xs font-semibold">{name}</span>
            <div className="absolute inset-0 translate-x-full group-hover:translate-x-0 transition-transform duration-200 ease-in-out  z-10 flex items-center justify-center cursor-pointer   bg-red-500 text-white">
                <TrashIcon />
            </div>
        </div>
    )
}

export default UserChip