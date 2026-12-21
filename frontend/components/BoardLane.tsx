"use client";

import { useState, type DragEvent } from "react";
import { ProjectInit, ProjectWithMembers } from "@/types/global";
import { EyeIcon, PenBox } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "./ui/skeleton";
export type LaneType = "not_assigned" | "assigned" | "completed";

interface BoardLaneProps {
    type: LaneType;
    loading: boolean;
    title: string;
    tasks?: (ProjectInit | ProjectWithMembers)[];
    onDropTask?: (taskId: string, to: LaneType) => void;
}

const styles: Record<LaneType, { bar: string; badge: string; over: string; avatar: string, text: string; }> = {
    not_assigned: {
        bar: "border-t-violet-500",
        badge: "bg-violet-50 text-violet-700",
        over: "ring-violet-400 bg-violet-50/60",
        avatar: "bg-violet-600",
        text: "text-violet-600",
    },
    assigned: {
        bar: "border-t-amber-500",
        badge: "bg-amber-50 text-amber-700",
        over: "ring-amber-400 bg-amber-50/60",
        avatar: "bg-amber-600",
        text: "text-amber-600"
    },
    completed: {
        bar: "border-t-emerald-500",
        badge: "bg-emerald-50 text-emerald-700",
        over: "ring-emerald-400 bg-emerald-50/60",
        avatar: "bg-emerald-600",
        text: "text-emerald-600"
    },
};

export const BoardLane = ({ type, loading, title, tasks = [], onDropTask }: BoardLaneProps) => {

    const [isOver, setIsOver] = useState(false);
    const style = styles[type];

    const handleDrop = (e: DragEvent<HTMLElement>) => {
        e.preventDefault();
        setIsOver(false);
        // const id = e.dataTransfer.getData("text/plain");
        // if (id && !tasks.some((t) => t.id === id)) onDropTask?.(id, type);
    };

    return (
        <section
            onDragOver={(e) => {
                e.preventDefault();
                setIsOver(true);
            }}
            // onDragLeave={(e) => {
            //     if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsOver(false);
            // }}
            onDrop={handleDrop}
            className={`min-w-70 flex-1 rounded-2xl border border-t-4 border-gray-200 p-4 transition ${style.bar} ${isOver ? `ring-2 ${style.over}` : "bg-gray-50/60"}`}
        >
            <div className="mb-4 flex items-center justify-between">
                <h2 className={`font-semibold tracking-tight ${style.text} flex items-center`}>{title}</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}>
                    {tasks.length}
                </span>
            </div>

            <div className="flex min-h-60 flex-col gap-3">
                {

                    loading ? (
                        <div className=" ">
                            <div className="space-y-3.5">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-62.5" />
                                    <Skeleton className="h-4 w-30" />
                                </div>
                                <div className="flex space-y-3.5 justify-between items-center">
                                    <Skeleton className="h-4 w-62.5" />
                                    <Skeleton className="h-4 w-30" />
                                </div>

                            </div>
                        </div>
                    ) : tasks.length > 0 ? (
                        tasks.map((task) => {
                            const members = "members" in task ? task.members : [];
                            return (
                                <article
                                    key={task.id}
                                    tabIndex={0}
                                    draggable={Boolean(onDropTask)}

                                    onDragStart={(e) => e.dataTransfer.setData("text/plain", task.id)}
                                    className="cursor-grab rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:cursor-grabbing"
                                >

                                    <h3 className="text-sm font-semibold text-gray-900 flex justify-between">

                                        {task.title}
                                        {type == "not_assigned" && (
                                            <div className="flex items-center gap-2">
                                                <Link className=" rounded-md flex items-center justify-center w-7 h-7 bg-violet-100 hover:bg-violet-400 hover:text-white transition-all  " href={`/todos/new?id=${task.id}`}>
                                                    <EyeIcon size={16} />
                                                </Link>
                                                <Link className=" rounded-md flex items-center justify-center w-7 h-7 bg-violet-100 hover:bg-violet-400 hover:text-white transition-all  " href={`/projects/${task.id}/edit`}>
                                                    <PenBox size={16} />
                                                </Link>
                                            </div>
                                        )}
                                    </h3>


                                    <div className="mt-3 flex items-center justify-between gap-2">
                                        <div className="flex justify-between w-full">
                                            <div className={`rounded-md px-2 py-1 text-xs font-medium capitalize ${style.badge}`}>
                                                {task.project_status.replace(/_/g, " ")}
                                            </div>
                                            {
                                                type == "not_assigned" && (
                                                    <div className={`rounded-md px-2 py-1 text-xs text-white font-medium capitalize ${task.status ? "bg-green-500 " : "bg-red-500 "}`}>
                                                        {task.status ? "Active" : "Inactive"}
                                                    </div>
                                                )
                                            }
                                        </div>
                                        {
                                            type != "not_assigned" && (
                                                <div className="flex -space-x-2">
                                                    {members.slice(0, 3).map((member) => (
                                                        <span
                                                            key={member.id}
                                                            title={member.first_name}
                                                            className={`flex px-2 py-1 items-center justify-center rounded-full text-xs font-semibold text-white ring-2 ring-white ${style.avatar}`}
                                                        >
                                                            {member.first_name}
                                                        </span>
                                                    ))}
                                                    {members.length > 3 && (
                                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-700 ring-2 ring-white">
                                                            +{members.length - 3}
                                                        </span>
                                                    )}
                                                </div>
                                            )
                                        }
                                    </div>
                                </article>
                            );
                        })

                    ) : (
                        <div className="rounded-xl border-2 border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">
                            No projects here yet
                        </div>
                    )}
            </div>
        </section>
    );
};