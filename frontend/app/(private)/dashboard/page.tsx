"use client"
import Link from "next/link";
import {
    CheckCircle2,
    Clock,
    ListTodo,
    Plus,
    ArrowUpRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import API from "@/lib/api/API";
import { useAuth } from "@/context/auth-context";

const clientStats = [
    {
        key: "totalTask",
        title: "Total Tasks",
        value: "0",
        description: "All your tasks",
        icon: ListTodo,
        url: `/tasks`,
    },
    {
        key: "totalProject",
        title: "Total Project",
        value: "0",
        description: "All your projects",
        icon: ListTodo,
        url: `/projects`,
    },
    {
        key: "completed",
        title: "Completed",
        value: "0",
        description: "Tasks completed",
        icon: CheckCircle2,
        url: `/tasks?status=completed`,
    },
    {
        key: "inreview",
        title: "In Review",
        value: "0",
        description: "Tasks waiting for approval",
        icon: Clock,
        url: `/tasks/in-review`,
    },
    {
        key: "incompleted",
        title: "Incomplete",
        value: "0",
        description: "Currently In Complete",
        icon: ArrowUpRight,
        url: `/tasks?status=incomplete`,
    },
];



export default function DashboardPage() {
    const { user } = useAuth();
    const isMember = user?.role == "user";

    const [progress, setProgress] = useState(0);
    const [recentTasks, setRecentTasks] = useState();



    useEffect(() => {
        const fetchData = async () => {

            try {

                const response = await API.get(`/users/dashboard`);
                if (response.data.success) {
                    const { data } = response.data;
                    const statsList = data.stats;
                    clientStats.forEach((item) => {
                        if (item.key in statsList) {
                            item.value = statsList[item.key]
                        }

                    })
                    setProgress(data.overall_progress);
                    setRecentTasks(data.recent_tasks)
                }
            } catch (error: unknown) {
                console.log(error)
            }
        }
        fetchData()
    }, [])



    return (
        <div className="p-8">

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900">
                    Dashboard
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Welcome back! Here's what's happening with your tasks.
                </p>
            </div>

            {/* Statistics */}
            <div className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-${isMember ? 4 : 5}`}>
                {clientStats.map((stat) => {
                    if (isMember && stat.key == "totalProject") return;
                    const Icon = stat.icon;

                    return (
                        <Card key={stat.title} className="border-none p-0 group">
                            <CardContent className="flex items-center justify-between p-6">
                                <div>
                                    <p className="text-lg font-semibold ">{stat.title}</p>
                                    <p className="mt-1 text-sm text-slate-600 ">{stat.description}</p>
                                    <h2 className="my-2 text-3xl font-bold text-primary ">{stat.value}</h2>

                                    <Link className="py-2 group-hover:text-primary group-hover:font-medium" href={stat.url}>View More</Link>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                    <Icon size={23} />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Progress */}
            <Card className="mt-7 border-none shadow-sm">
                <CardContent className="p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold">Overall Progress</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your task completion rate
                            </p>
                        </div>

                        <span className="text-xl font-bold text-violet-600">
                            {progress}%
                        </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div style={{ width: `${progress}%` }} className="h-full transition-all delay-300 rounded-full bg-violet-600" />
                    </div>
                </CardContent>
            </Card>

            {/* Recent Tasks */}
            <Card className="mt-7 border-none shadow-sm">
                <CardContent className="p-6">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">Recent Tasks</h2>
                            <p className="text-sm text-slate-500">
                                Your latest activities
                            </p>
                        </div>

                        <Button variant="outline" >
                            <Link href="/tasks">
                                View all
                            </Link>
                        </Button>
                    </div>

                    {/* <div className="space-y-4">
                        {recentTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
                            >
                                <div>
                                    <h3 className="font-medium">{task.subject}</h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {todo.description}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Badge variant="outline">{todo.priority}</Badge>

                                    <Badge
                                        className={
                                            todo.status === "Completed"
                                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                                : todo.status === "In Progress"
                                                    ? "bg-blue-100 text-blue-700 hover:bg-blue-100"
                                                    : "bg-amber-100 text-amber-700 hover:bg-amber-100"
                                        }
                                    >
                                        {todo.status}
                                    </Badge>
                                </div>
                            </div>
                        ))}
                    </div> */}
                </CardContent>
            </Card>

        </div>
    );
}