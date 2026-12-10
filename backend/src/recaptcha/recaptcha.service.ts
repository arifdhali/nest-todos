import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleRecaptchaResponse, verifyCaptch } from './type.js';

@Injectable()
export class RecaptchaService {

    private secretKey: string;
    private minimumScore: number;


    constructor(private readonly config: ConfigService) {
        this.secretKey = this.config.getOrThrow<string>("RECAPTCHA_SECRET_KEY")
        this.minimumScore = Number(this.config.getOrThrow<string>("RECAPTCHA_MINIMUM_SCORE"))
    }

    async verify(data: verifyCaptch): Promise<boolean | false> {


        if (!data.token) {
            throw new BadRequestException("reCAPTCHA token is required")
        }

        let body = new URLSearchParams({
            secret: this.secretKey,
            response: data.token
        })
        let result: GoogleRecaptchaResponse;

        try {
            let response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
                method: "POST",
                body,
                signal: AbortSignal.timeout(5000)
            })

            if (!response.ok) {
                throw new Error("Google verification request failed");
            }
            result = await response.json();
        } catch (err) {
            throw new ServiceUnavailableException("Unable to verify reCAPTCHA right now");
        }

        if (!result.success) {
            throw new BadRequestException("reCAPTCHA verification failed");
        }

        if (result.action != data.action) {
            throw new BadRequestException("Invalid reCAPTCHA action")
        }

        if (result?.score && result?.score < this.minimumScore) {
            throw new BadRequestException("Suspicious activity detected")
        }
        return true;
    }
}
