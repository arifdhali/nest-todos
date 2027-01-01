export interface Tasks {
    id: number | string;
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


export interface AllTasks extends Tasks {
    assignedTo?: string[];
    created_by: string;
    project_title: string;
}


export type TodoFilters = {
    status: "all" | "completed" | "progress" | "incompleted";
    search: string;
    perPage: number;
    page: number;
};
export interface EditTodos extends Tasks {
    id: number;
    subject: string;
    description: string;
    priority: number;
    shared_with: sharedUser[]
}
export interface ProjectInit {
    id: string;
    title: string;
    status: boolean;
    project_status: string;
    budget: string;
}

interface Members {
    id: number;
    first_name: string;
}

export interface ProjectWithMembers extends ProjectInit {
    members: Members[];
}

export interface AllProjects {
    not_assigned: ProjectInit[];
    assigned: ProjectWithMembers[];
    completed: ProjectWithMembers[];
}
export interface ProjectView extends ProjectInit {
    endDate: Date,
    startDate: Date,
    tasks: []
}
export interface PaginationMeta {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export type ProjectType = keyof AllProjects;

// export interface viewProject extends ProjectInit {

// }
export const ACCEPTED_FILE_TYPES = ".pdf, .jpg, .jpeg, .png, .docx";
export const ACCEPTED_FILE_MIME_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];




export const NotificationsType = {
    PROJECTS: '/projects',
    TODOS: '/todos',
    COMMENTS: '/comments',
}

