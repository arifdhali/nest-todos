export type verifyCaptch = {
    token: string;
    action: string;
}

export type GoogleRecaptchaResponse = {
    success: boolean;
    score?: number;
    action?: string;
    hostname?: string;
    challenge_ts?: string;
    "error-codes"?: string[];
};

export const whoomUsedCaptcha = {
    register: "register",
    login: "login"

}