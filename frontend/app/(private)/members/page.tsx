"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    EyeIcon,
    AlertTriangle,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import API from "@/lib/api/API";
import moment from "moment";
import { toast } from "sonner";
import { PaginationMeta } from "@/types/global";

interface Member {
    id: number;
    first_name: string;
    last_name: string | null;
    user_name: string;
    email: string;
    status: boolean;
    created_at: string;
    current_project?: string | null;
}



const MembersPage = () => {
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
    const [members, setMembers] = useState<Member[]>([]);

    const [loading, setLoading] = useState(true);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const [deleteMember, setDeleteMember] = useState<Member | null>(null);

    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    const perPage = 10;

    const [pagination, setPagination] = useState<PaginationMeta>({
        page: 1,
        perPage: 10,
        total: 0,
        totalPages: 0,
    });


    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);


    useEffect(() => {
        const controller = new AbortController();

        const getMyMembers = async () => {
            setLoading(true);

            try {
                const response = await API.get("/members", {
                    params: {
                        page,
                        perPage,
                        search: debouncedSearch,
                    },
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                if (response.data.success) {
                    setMembers(response.data.data?.members ?? []);

                    setPagination(
                        response.data.pagination ?? {
                            page,
                            perPage,
                            total: response.data.data?.length ?? 0,
                            totalPages: 1,
                        },
                    );

                    setSelectedMembers([]);
                }
            } catch (err) {
                if (controller.signal.aborted) return;
                toast.error(isAxiosError(err) ? err.response?.data?.message || "Something went wrong!"
                    : "Something went wrong!",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        getMyMembers();

        return () => controller.abort();
    }, [page, debouncedSearch, refreshKey]);

    const isAllSelected =
        members.length > 0 &&
        members.every((member) => selectedMembers.includes(member.id));

    const handleSelectAll = (checked: boolean) => {
        setSelectedMembers(checked ? members.map((member) => member.id) : []);
    };
    const handleSelectMember = (memberId: number, checked: boolean) => {
        setSelectedMembers((prev) =>
            checked ? [...new Set([...prev, memberId])] : prev.filter((id) => id !== memberId),
        );
    };

    const confirmDeleteMember = async () => {
        if (!deleteMember || deleteLoading) return;
        setDeleteLoading(true);

        try {
            const response = await API.delete(`/members`, {
                data: {
                    memberIds: [deleteMember.id]
                }
            });
            if (response.data.success) {
                toast.success(response.data.message || "Member removed successfully");
                setDeleteMember(null);
                if (members.length === 1 && page > 1) {
                    setPage((prev) => prev - 1);
                } else {
                    setRefreshKey((prev) => prev + 1);
                }
            } else {
                toast.error(response.data.message || "Unable to remove member");
            }
        } catch (err) {
            toast.error(isAxiosError(err) ? err.response?.data?.message || "Unable to remove member" : "Unable to remove member",);
        } finally {
            setDeleteLoading(false);
        }
    };
    console.log(deleteMember)

    return (
        <>
            <div className="p-8">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">My Members</h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage and organize all your members.
                        </p>
                    </div>

                    <Link
                        className={buttonVariants({ variant: "default" })}
                        href="/members/add"
                    >
                        <Plus size={18} className="mr-2" />
                        Add New Member
                    </Link>
                </div>

                <Card className="mb-6 border-none shadow-sm p-0!">
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row">
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <Input
                                placeholder="Search members by name or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Members Table */}
                <Card className="border-none p-0">
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-violet-100">
                                <TableRow>
                                    <TableHead className="w-15 px-5">
                                        <Checkbox
                                            className="cursor-pointer w-5 h-5 border-violet-400"
                                            aria-label="Select all members"
                                            checked={isAllSelected}
                                            disabled={loading || members.length === 0}
                                            onCheckedChange={(checked) =>
                                                handleSelectAll(checked === true)
                                            }
                                        />
                                    </TableHead>

                                    <TableHead>First Name</TableHead>
                                    <TableHead>Last Name</TableHead>
                                    <TableHead>Joined Date</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Current Project</TableHead>

                                    <TableHead className="text-center">Status</TableHead>

                                    <TableHead className="text-center px-5">Actions</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-32 text-center">
                                            <div className="flex items-center justify-center">
                                                <Spinner className="text-violet-500 w-8 h-8" />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : members.length > 0 ? (members.map((member) => (
                                    <TableRow
                                        key={member.id}
                                        data-state={
                                            selectedMembers.includes(member.id)
                                                ? "selected"
                                                : undefined
                                        }
                                    >
                                        <TableCell className="px-5">
                                            <Checkbox
                                                className="cursor-pointer w-5 h-5 border-violet-400"
                                                aria-label={`Select ${member.first_name}`}
                                                checked={selectedMembers.includes(member.id)}
                                                onCheckedChange={(checked) =>
                                                    handleSelectMember(member.id, checked === true)
                                                }
                                            />
                                        </TableCell>

                                        <TableCell className="font-medium">{member.first_name}</TableCell>
                                        <TableCell>{member.last_name || "—"}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-sm">
                                                    {member.created_at
                                                        ? moment(member.created_at).format("DD-MM-YYYY")
                                                        : "—"}
                                                </span>

                                                {member.created_at && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {moment(member.created_at).fromNow()}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{member.email}</TableCell>
                                        <TableCell>
                                            {member.current_project ? (
                                                <Badge className="bg-violet-100 text-violet-700">
                                                    {member.current_project}
                                                </Badge>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">
                                                    Not Assigned
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge
                                                className={member.status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                                                {member.status ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-center gap-1">
                                                <Link
                                                    href={`/members/${member.id}/edit`}
                                                    className={buttonVariants({
                                                        variant: "ghost",
                                                        size: "icon",
                                                    })}
                                                    aria-label="Edit member"
                                                >
                                                    <Pencil size={17} />
                                                </Link>

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label="Remove member"
                                                    onClick={() => setDeleteMember(member)}
                                                    className="text-red-500 hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2 size={17} />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="h-32 text-center text-muted-foreground"
                                        >
                                            No members found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <div className="mt-5 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Showing {members.length} of {pagination.total} members
                    </p>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            Previous
                        </Button>

                        <span className="px-3 text-sm">
                            {page} of {Math.max(1, pagination.totalPages)}
                        </span>

                        <Button
                            variant="outline"
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>

            <Dialog
                open={deleteMember !== null}
                onOpenChange={(open) => {
                    if (!open && !deleteLoading) {
                        setDeleteMember(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="mb-3 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                            <AlertTriangle size={24} />
                        </div>

                        <DialogTitle>Remove this member?</DialogTitle>

                        <DialogDescription>
                            Are you sure you want to remove{" "}
                            <strong>
                                {deleteMember?.first_name} {deleteMember?.last_name}
                            </strong>{" "}
                            from your member list?
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 gap-2">
                        <Button
                            variant="outline"
                            disabled={deleteLoading}
                            onClick={() => setDeleteMember(null)}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="destructive"
                            disabled={deleteLoading}
                            onClick={confirmDeleteMember}
                        >
                            {deleteLoading && <Spinner />}
                            Remove Member
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default MembersPage;
