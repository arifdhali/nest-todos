"use client"

export async function executeRecaptcha(action: string): Promise<string> {
    const recaptchaSitekey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY as string;
    if (!recaptchaSitekey) {
        throw new Error("reCAPTCHA site key missing");
    }

    if (!window.grecaptcha) {
        throw new Error("reCAPTCHA script not loaded");
    }


    return new Promise((resolve, reject) => {
        window.grecaptcha.ready(async () => {
            try {
                const token = await window.grecaptcha.execute(recaptchaSitekey, {
                    action
                })
                resolve(token)
            } catch (err) {
                reject(err)
            }
        })
    })
}