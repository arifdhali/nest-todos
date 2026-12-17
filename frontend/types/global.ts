export interface Todo {
    id: number;
    subject: string;
    description: string;
    isOwner: boolean;
    priority: number;
    completed: string;
    date: string;
};


type sharedUser = {
    id: number;
    name: string;
}


export interface AllTodos extends Todo {
    created_by: string;
    shared_users: sharedUser[]
}


export type TodoFilters = {
    status: "all" | "completed" | "progress" | "incompleted";
    search: string;
    perPage: number;
    page: number;
};
