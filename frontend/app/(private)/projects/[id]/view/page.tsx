"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
    Wallet,
    CalendarDays,
    ListTodo,
    Users,
    Plus,
    Download,
    CircleCheck,
    CircleDashed,
    Circle,
    ChevronRight,
    ChevronLeft,
    Pencil,
    Search,
    MoreHorizontal
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import API from "@/lib/api/API";

// Static Project Data
const project = {
    id: "PRJ-204",
    title: "Cloud Platform Modernization",
    description:
        "Migrating legacy billing, authentication, and telemetry pipelines to multi-region managed containers with zero-downtime cutover.",
    category: "Infrastructure & Core Services",
    status: "On Track",
    budget: 145000,
    spent: 98600,
    startDate: "Sep 15, 2026",
    endDate: "Dec 28, 2026",
    lead: "Maya Patel",
    contributors: 6,
    totalTasks: 25,
    completedTasks: 17,
    activeTasks: 5,
    reviewTasks: 3
};

// Static Milestones
const milestones = [
    {
        id: 1,
        title: "Architecture",
        status: "completed"
    },
    {
        id: 2,
        title: "Core Migration",
        status: "completed"
    },
    {
        id: 3,
        title: "Load & QA Testing",
        status: "active"
    },
    {
        id: 4,
        title: "Production Cutover",
        status: "pending"
    }
];

// Static Tasks
const tasks = [
    {
        id: "TSK-101",
        title: "Zero-downtime PostgreSQL cluster cutover",
        createdBy: "Me",
        assignee: "Daniel Cho",
        priority: "High",
        status: "Completed",
        dueDate: "Nov 12, 2026"
    },
    {
        id: "TSK-104",
        title: "Multi-region API gateway failover & health checks",
        createdBy: "Me",
        assignee: "Elena Rostova",
        priority: "High",
        status: "In Progress",
        dueDate: "Dec 22, 2026"
    },
    {
        id: "TSK-108",
        title: "OAuth2 token rotation & session store audit",
        createdBy: "SL",
        assignee: "Samira Lin",
        priority: "Medium",
        status: "In Review",
        dueDate: "Dec 23, 2026"
    },
    {
        id: "TSK-112",
        title: "Billing webhook idempotency & retry queue",
        createdBy: "Me",
        assignee: "Maya Patel",
        priority: "High",
        status: "In Progress",
        dueDate: "Dec 24, 2026"
    },
    {
        id: "TSK-115",
        title: "OpenTelemetry distributed tracing instrumentation",
        createdBy: "JB",
        assignee: "Jonas Berg",
        priority: "Normal",
        status: "Completed",
        dueDate: "Nov 29, 2026"
    },
    {
        id: "TSK-118",
        title: "Synthetic load testing at 12,000 req/s",
        createdBy: "Me",
        assignee: "Daniel Cho",
        priority: "High",
        status: "In Progress",
        dueDate: "Dec 26, 2026"
    },
    {
        id: "TSK-121",
        title: "Terraform IAM least-privilege policy review",
        createdBy: "ER",
        assignee: "Elena Rostova",
        priority: "Medium",
        status: "In Review",
        dueDate: "Dec 25, 2026"
    },
    {
        id: "TSK-124",
        title: "DNS weighted routing & canary cutover runbook",
        createdBy: "Me",
        assignee: "Maya Patel",
        priority: "High",
        status: "In Progress",
        dueDate: "Dec 27, 2026"
    },
    {
        id: "TSK-126",
        title: "Container image vulnerability scanning pipeline",
        createdBy: "SL",
        assignee: "Samira Lin",
        priority: "Normal",
        status: "Completed",
        dueDate: "Dec 04, 2026"
    },
    {
        id: "TSK-129",
        title: "Automated S3 cross-region backup verification",
        createdBy: "Me",
        assignee: "Jonas Berg",
        priority: "Normal",
        status: "Completed",
        dueDate: "Dec 08, 2026"
    }
];

const filters = [
    "All",
    "In Progress",
    "In Review",
    "Completed"
];

const statusStyles: Record<string, string> = {
    Completed: "bg-green-500/10 text-green-600",
    "In Progress": "bg-blue-500/10 text-blue-600",
    "In Review": "bg-amber-500/10 text-amber-600"
};

const priorityStyles: Record<string, string> = {
    High: "text-red-600",
    Medium: "text-amber-600",
    Normal: "text-muted-foreground"
};

export default function ProjectDetailsPage() {
    const [projects, setProject] = useState();

    const { id } = useParams<{ id: string }>();

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [page, setPage] = useState(1);

    const pageSize = 5;

    const progress = Math.round(
        (project.completedTasks / project.totalTasks) * 100
    );

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Filter Tasks
    const filteredTasks = tasks.filter((task) => {

        const query = search.trim().toLowerCase();

        const matchesSearch =
            task.title.toLowerCase().includes(query) ||
            task.assignee.toLowerCase().includes(query) ||
            task.id.toLowerCase().includes(query);

        const matchesStatus =
            status === "All" || task.status === status;

        return matchesSearch && matchesStatus;
    });

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredTasks.length / pageSize)
    );

    const startIndex = (page - 1) * pageSize;

    const visibleTasks = filteredTasks.slice(
        startIndex,
        startIndex + pageSize
    );

    const metrics = [
        {
            title: "Project Budget",
            value: formatCurrency(project.budget),
            description: `${formatCurrency(project.spent)} spent · ${formatCurrency(project.budget - project.spent)} remaining`,
            icon: Wallet
        },
        {
            title: "Start & End Date",
            value: project.endDate,
            description: `Started on ${project.startDate}`,
            icon: CalendarDays
        },
        {
            title: "Assigned Tasks",
            value: `${project.totalTasks} Tasks`,
            description: `${project.completedTasks} completed · ${project.activeTasks} active · ${project.reviewTasks} in review`,
            icon: ListTodo
        },
        {
            title: "Project Lead & Team",
            value: project.lead,
            description: `${project.contributors} contributors`,
            icon: Users
        }
    ];

    useEffect(() => {

        async function fetchData() {
            try {
                const response = await API.get(`/projects/${id}`);
                console.log(response.data);
                if (response.data.success) {
                    setProject(response.data.data)
                }
            } catch (err) {
                console.log(err)
            }
        }
        fetchData();
    }, [])

    return (
        <div className="min-h-screen space-y-8 p-4 md:p-8">

            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Link href="/projects" className="hover:text-foreground" >
                    Projects
                </Link>

                <ChevronRight size={16} />
                <span className="truncate text-foreground">
                    {project?.title}
                </span>

            </div>

            {/* Project Header */}
            <section className="flex flex-col justify-between gap-6 lg:flex-row">

                <div className="max-w-3xl space-y-3">

                    <div className="flex flex-wrap items-center gap-3">

                        <Badge
                            variant="secondary"
                            className="font-mono"
                        >
                            {project.id}
                        </Badge>

                        <Badge className="bg-green-500/10 text-green-600">
                            {project.status}
                        </Badge>

                        <span className="text-sm text-muted-foreground">
                            {project.category}
                        </span>

                    </div>

                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                        {project.title}
                    </h1>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                        {project.description}
                    </p>

                </div>

                {/* Action Buttons */}
                <div className="flex shrink-0 flex-wrap items-start gap-2">

                    <Link
                        href={`/dashboard/projects/${id}/edit`}
                        className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted"
                    >
                        <Pencil size={16} />
                        Edit Project
                    </Link>

                    <Button variant="outline" disabled>
                        <Download size={16} />
                        Export Summary
                    </Button>

                    <Link
                        href={`/dashboard/todos/new?projectId=${encodeURIComponent(id)}`}
                        className="inline-flex h-9 items-center gap-2 rounded-md bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-700"
                    >
                        <Plus size={16} />
                        Add Task
                    </Link>

                </div>

            </section>

            {/* Overview Cards */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {metrics.map((metric) => {

                    const Icon = metric.icon;

                    return (
                        <Card key={metric.title}>

                            <CardContent className="space-y-5 p-5">

                                <div className="flex items-center justify-between gap-2">

                                    <span className="text-sm font-medium text-muted-foreground">
                                        {metric.title}
                                    </span>

                                    <div className="rounded-lg bg-violet-500/10 p-2">

                                        <Icon
                                            size={18}
                                            className="text-violet-600"
                                        />

                                    </div>

                                </div>

                                <div className="space-y-2">

                                    <div className="flex items-center gap-2">

                                        {metric.title === "Project Lead & Team" && (
                                            <Avatar className="size-8">

                                                <AvatarFallback className="bg-violet-500/10 text-violet-600">
                                                    MP
                                                </AvatarFallback>

                                            </Avatar>
                                        )}

                                        <h3 className="text-xl font-semibold">
                                            {metric.value}
                                        </h3>

                                    </div>

                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        {metric.description}
                                    </p>

                                </div>

                            </CardContent>

                        </Card>
                    );
                })}

            </section>

            {/* Project Progress */}
            <Card>

                <CardContent className="space-y-6 p-6">

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                        <div className="space-y-1">

                            <h2 className="text-lg font-semibold">
                                Project Progress
                            </h2>

                            <p className="text-sm text-muted-foreground">
                                {/* {project.completedTasks} of {project.totalTasks} tasks completed */}
                            </p>

                        </div>

                        <div className="flex items-center gap-2">

                            <span className="text-2xl font-bold text-violet-600">
                                {/* {progress}% */}
                            </span>

                            <span className="text-sm text-muted-foreground">
                                Overall Completion
                            </span>

                        </div>

                    </div>

                    {/* Progress Bar */}
                    <div
                        role="progressbar"
                        aria-label="Project completion"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-3 w-full overflow-hidden rounded-full bg-muted"
                    >

                        <div
                            className="h-full rounded-full bg-violet-600 transition-all duration-500"
                            style={{
                                width: `${progress}%`
                            }}
                        />

                    </div>

                    {/* Milestones */}
                    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                        {milestones.map((milestone) => (

                            <div
                                key={milestone.id}
                                className="flex items-center gap-2"
                            >

                                {milestone.status === "completed" ? (

                                    <CircleCheck
                                        size={18}
                                        className="shrink-0 text-green-600"
                                    />

                                ) : milestone.status === "active" ? (

                                    <CircleDashed
                                        size={18}
                                        className="shrink-0 text-violet-600"
                                    />

                                ) : (

                                    <Circle
                                        size={18}
                                        className="shrink-0 text-muted-foreground"
                                    />

                                )}

                                <span className="text-sm font-medium">
                                    {milestone.id}. {milestone.title}
                                </span>

                            </div>

                        ))}

                    </div>

                </CardContent>

            </Card>

            {/* Assigned Tasks Section */}
            <section className="space-y-5">

                {/* Table Header */}
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">

                    <div className="flex items-center gap-2">

                        <ListTodo
                            size={22}
                            className="text-violet-600"
                        />

                        <h2 className="text-xl font-semibold">
                            Assigned Tasks
                        </h2>

                        <Badge variant="secondary">
                            {tasks.length}
                        </Badge>

                    </div>

                    {/* Search Input */}
                    <div className="relative w-full lg:w-80">

                        <Search
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />

                        <Input
                            type="search"
                            placeholder="Search tasks or assignees..."
                            aria-label="Search tasks or assignees"
                            className="pl-9"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                    </div>

                </div>

                {/* Status Filters */}
                <div className="flex flex-wrap items-center gap-2">

                    {filters.map((filter) => {

                        const count = filter === "All"
                            ? tasks.length
                            : tasks.filter(
                                (task) => task.status === filter
                            ).length;

                        return (
                            <Button
                                key={filter}
                                size="sm"
                                aria-pressed={status === filter}
                                variant={
                                    status === filter
                                        ? "default"
                                        : "outline"
                                }
                                className={
                                    status === filter
                                        ? "rounded-full bg-violet-600 text-white hover:bg-violet-700"
                                        : "rounded-full"
                                }
                                onClick={() => {
                                    setStatus(filter);
                                    setPage(1);
                                }}
                            >
                                {filter} ({count})
                            </Button>
                        );
                    })}

                </div>

                {/* Tasks Table */}
                <div className="overflow-hidden rounded-lg border bg-card">

                    <div className="overflow-x-auto">

                        <Table className="min-w-[900px]">

                            <TableHeader className="bg-muted/50">

                                <TableRow>

                                    <TableHead className="px-5 py-4">
                                        Task Name
                                    </TableHead>

                                    <TableHead className="text-center">
                                        Created By
                                    </TableHead>

                                    <TableHead>Assignee</TableHead>

                                    <TableHead>Priority</TableHead>

                                    <TableHead>Status</TableHead>

                                    <TableHead>Due Date</TableHead>

                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>

                                </TableRow>

                            </TableHeader>

                            <TableBody>

                                {visibleTasks.length === 0 ? (

                                    <TableRow>

                                        <TableCell
                                            colSpan={7}
                                            className="h-40 text-center text-muted-foreground"
                                        >
                                            No tasks found.
                                        </TableCell>

                                    </TableRow>

                                ) : (

                                    visibleTasks.map((task) => (

                                        <TableRow key={task.id}>

                                            {/* Task Name */}
                                            <TableCell className="px-5 py-4">

                                                <div className="flex flex-col gap-1">

                                                    <span className="font-mono text-xs text-muted-foreground">
                                                        {task.id}
                                                    </span>

                                                    <span className="max-w-80 whitespace-normal font-medium">
                                                        {task.title}
                                                    </span>

                                                </div>

                                            </TableCell>

                                            {/* Created By */}
                                            <TableCell>

                                                <div className="flex justify-center">

                                                    <Avatar className="size-8">

                                                        <AvatarFallback className="bg-violet-500/10 text-xs text-violet-600">
                                                            {task.createdBy}
                                                        </AvatarFallback>

                                                    </Avatar>

                                                </div>

                                            </TableCell>

                                            {/* Assignee */}
                                            <TableCell>
                                                {task.assignee}
                                            </TableCell>

                                            {/* Priority */}
                                            <TableCell>

                                                <span
                                                    className={`text-sm font-medium ${priorityStyles[task.priority]}`}
                                                >
                                                    {task.priority}
                                                </span>

                                            </TableCell>

                                            {/* Status */}
                                            <TableCell>

                                                <Badge
                                                    variant="secondary"
                                                    className={statusStyles[task.status]}
                                                >
                                                    {task.status}
                                                </Badge>

                                            </TableCell>

                                            {/* Due Date */}
                                            <TableCell className="text-sm text-muted-foreground">
                                                {task.dueDate}
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell className="text-right">

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Actions for ${task.id}`}
                                                    disabled
                                                >
                                                    <MoreHorizontal size={18} />
                                                </Button>

                                            </TableCell>

                                        </TableRow>

                                    ))

                                )}

                            </TableBody>

                        </Table>

                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col items-center justify-between gap-4 border-t p-4 sm:flex-row">

                        <p className="text-sm text-muted-foreground">

                            Showing{" "}

                            {filteredTasks.length === 0
                                ? 0
                                : startIndex + 1}

                            {" "}-{" "}

                            {Math.min(
                                startIndex + pageSize,
                                filteredTasks.length
                            )}

                            {" "}of {filteredTasks.length} tasks

                        </p>

                        <div className="flex items-center gap-2">

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                <ChevronLeft size={16} />
                                Previous
                            </Button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((pageNumber) => (

                                <Button
                                    key={pageNumber}
                                    size="sm"
                                    aria-current={
                                        page === pageNumber
                                            ? "page"
                                            : undefined
                                    }
                                    variant={
                                        page === pageNumber
                                            ? "default"
                                            : "outline"
                                    }
                                    onClick={() => setPage(pageNumber)}
                                >
                                    {pageNumber}
                                </Button>

                            ))}

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                                <ChevronRight size={16} />
                            </Button>

                        </div>

                    </div>

                </div>

            </section>

        </div>
    );
}