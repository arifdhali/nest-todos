import { NextResponse } from "next/server"
import { NextRequest } from "next/server"

const API_SERVER = process.env.NEXT_PUBLIC_API_SERVER;

// in token we will receive 3 - HEADER.PAYLOAD.SIGNATURE
const isExpiringAccessToken = (token: string): boolean => {

    try {
        const payload = token.split(".")[1];
        if (!payload) return true;
        const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));

        const expiryTime = decoded.exp * 1000;
        const refreshThreshold = Date.now() + 60_000;

        return expiryTime <= refreshThreshold
    } catch {
        return true;
    }
}

export async function proxy(request: NextRequest) {
    const host = request.headers.get("host");
    const accessToken = request.cookies.get("access_token")?.value;
    const refreshToken = request.cookies.get("refresh_token")?.value;


    const protocol = request.headers.get("x-forwarded-proto") ?? "http";

    const currentUrl = new URL(`${protocol}://${host}${request.nextUrl.pathname}${request.nextUrl.search}`);



    if (!accessToken && !refreshToken) {
        return NextResponse.redirect(new URL("/login", currentUrl.toString()));
    }

    //  this is checking expire times 
    if (accessToken && !isExpiringAccessToken(accessToken)) {
        return NextResponse.next()
    }

    if (!refreshToken) {
        return NextResponse.redirect(new URL("/login", currentUrl.toString()));
    }

    try {
        const refResponse = await fetch(`${API_SERVER}/auth/refresh`, {
            method: "POST",
            headers: {
                Cookie: request.headers.get("cookie") ?? ""
            },
            cache: "no-store"
        })
        if (!refResponse.ok) {
            return NextResponse.redirect(new URL("/login", currentUrl.toString()))
        }

        const setCookies = refResponse.headers.getSetCookie();


        for (const cookie of setCookies) {
            const [cookiePair] = cookie.split(";");

            const separator = cookiePair.indexOf("=");

            if (separator === -1) continue;
            const name = cookiePair.slice(0, separator).trim();
            const value = cookiePair.slice(separator + 1);

            if (name) {
                request.cookies.set(name, value)
            }

        }
        const requestHeaders = new Headers(request.headers);


        requestHeaders.set('cookie', request.cookies.toString())

        const response = NextResponse.next({
            headers: requestHeaders
        })


        for (const cookie of setCookies) {
            response.headers.append("Set-Cookie", cookie);
        }
        return response;

    } catch (error) {
        console.error("PROXY TOKEN REFRESH ERROR:", error);
        return NextResponse.redirect(new URL("/login", request.url));
    }

}


export const config = {
    matcher: [
        "/projects/:path*",
        "/tasks/:path*",
        "/dashboard/:path*",
    ]
}