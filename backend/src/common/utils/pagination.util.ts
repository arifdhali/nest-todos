export function getPagination(page: number, perPage: number) {
    return {
        skip: (page - 1) * perPage,
        take: perPage
    }
}

export function getPaginationMeta(page: number, perPage: number, total: number) {


    const totalPages = Math.ceil(total / perPage);


    return {
        page,
        perPage,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
    }

}