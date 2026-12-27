"use client";

import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";

import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Field, FieldLabel } from "@/components/ui/field";
import { PaginationMeta } from "@/types/global";

interface CustomPaginationProps {
    pagination: PaginationMeta;
    page: number;
    perPage: number;
    setPage: (page: number) => void;
    setPerPage: (perPage: number) => void;
    loading?: boolean;
}

const CustomPagination = ({ pagination, page, perPage, setPage, setPerPage, loading = false }: CustomPaginationProps) => {

    const { totalPages, total } = pagination;

    const getPageNumbers = (): (number | string)[] => {

        if (totalPages <= 5) {
            return Array.from(
                { length: totalPages },
                (_, index) => index + 1
            );
        }

        if (page <= 3) {
            return [1, 2, 3, 4, "...", totalPages];
        }

        if (page >= totalPages - 2) {
            return [
                1,
                "...",
                totalPages - 3,
                totalPages - 2,
                totalPages - 1,
                totalPages
            ];
        }

        return [
            1,
            "...",
            page - 1,
            page,
            page + 1,
            "...",
            totalPages
        ];
    };

    const handlePageChange = (newPage: number) => {
        if (loading || newPage < 1 || newPage > totalPages || newPage === page) return;
        setPage(newPage);
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 px-15">
            <Field orientation="horizontal" className="w-fit">
                <FieldLabel htmlFor="select-rows-per-page">
                    Rows per page
                </FieldLabel>
                <Select
                    value={String(perPage)}
                    disabled={loading}
                    onValueChange={(value) => {
                        if (value !== null) {
                            setPerPage(Number(value));
                        }
                    }}
                >
                    <SelectTrigger className="w-20" id="select-rows-per-page">
                        <SelectValue />
                    </SelectTrigger>

                    <SelectContent align="start">
                        <SelectGroup>
                            {[10, 25, 50, 100].map((size) => (
                                <SelectItem
                                    key={size}
                                    value={String(size)}
                                >
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>

            </Field>
            <Pagination className="w-auto mx-0">
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious href="#" aria-disabled={!pagination.hasPreviousPage || loading}
                            className={!pagination.hasPreviousPage || loading ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            onClick={(e) => {
                                e.preventDefault();
                                handlePageChange(page - 1);
                            }}
                        />
                    </PaginationItem>

                    {getPageNumbers().map((item, index) => (

                        <PaginationItem key={`${item}-${index}`}>
                            {typeof item === "number" ? (
                                <PaginationLink href="#" isActive={page === item} aria-disabled={loading} className={loading ? "pointer-events-none opacity-50" : "cursor-pointer"}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handlePageChange(item);
                                    }}>
                                    {item}
                                </PaginationLink>

                            ) : (
                                <PaginationEllipsis />
                            )}
                        </PaginationItem>
                    ))}
                    <PaginationItem>
                        <PaginationNext href="#" aria-disabled={!pagination.hasNextPage || loading}
                            className={!pagination.hasNextPage || loading ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            onClick={(e) => {
                                e.preventDefault();
                                handlePageChange(page + 1);
                            }}
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    );
};

export default CustomPagination;