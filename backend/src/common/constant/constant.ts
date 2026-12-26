export const PERMISSION_KEY = "permission";
export const ROLES_KEY = "roles"
export const passwordMinLength = 12;

export type userType = {
    sub: number,
    sid: string,
    username: string,
    email: string,
    role: string;
}

export type sendMailBodyType = {
    to: string,
    subject: string,
    text?: string,
    html?: string
}


export const FILE_EXTENSIONS: Record<string, string> = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx"
};