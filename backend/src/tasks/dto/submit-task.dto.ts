export class submitTasksDto {


    ids: string[];
    completed_at?: string;
    complete_status: string;
}


export class submissionTasksDto {
    req_type: "completed" | "incompleted";
}