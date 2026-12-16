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
    shared_by: sharedUser[]
    shared_users: sharedUser[]
}
