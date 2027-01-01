import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';


@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly cofigService: ConfigService) { }
  async canActivate(context: ExecutionContext,): Promise<boolean> {
    let ctx = context.switchToHttp();
    const req = ctx.getRequest();

    let authHeader = req.headers.authorization;
    let token: string | undefined = '';

    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1]
    } else if (req.cookies?.access_token) {
      token = req.cookies?.access_token
    }

    if (!token) {
      throw new UnauthorizedException("Authentication token is required");
    }

    try {
      let payload = await this.jwt.verifyAsync(token, {
        secret: this.cofigService.getOrThrow<string>("JWT_SECRET"),
      });

      if (!payload.role) {
        throw new ForbiddenException("Something went wrong, Please re-login")
      }
      req["user"] = payload;
      return true;

    } catch (error: any) {
      throw new UnauthorizedException("Please login again")
    }


  }
}
