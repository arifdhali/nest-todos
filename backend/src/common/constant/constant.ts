export const PERMISSION_KEY = "permission";
export const ROLES_KEY = "roles"
export const passwordMinLength = 12;

export type userType = {
    sub: number,
    sid: string,
    username: string,
    email: string,
}

export type sendMailBodyType = {
    to: string,
    subject: string,
    text?: string,
    html?: string
}