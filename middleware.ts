import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const pathname = request.nextUrl.pathname;
  const isDashboard = pathname.startsWith("/dashboard");
  const isCommunity = pathname.startsWith("/community");

  if ((isDashboard || isCommunity) && !claims) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (claims && (isDashboard || isCommunity)) {
    const userId = String(claims.sub ?? "");
    const { data: profile } = await supabase.from("profiles")
      .select("phone_verified_at").eq("id", userId).maybeSingle();

    if (process.env.MILE_PHONE_VERIFICATION_ENABLED === "true" && !profile?.phone_verified_at && pathname !== "/verify-phone") {
      const verifyUrl = request.nextUrl.clone();
      verifyUrl.pathname = "/verify-phone";
      verifyUrl.search = "";
      return NextResponse.redirect(verifyUrl);
    }

    if (isCommunity) {
      const { data: membership } = await supabase.from("community_memberships")
        .select("status").eq("user_id", userId).maybeSingle();
      if (membership?.status !== "active") {
        const workspaceUrl = request.nextUrl.clone();
        workspaceUrl.pathname = "/dashboard";
        workspaceUrl.search = "";
        workspaceUrl.searchParams.set("notice", "community_verification_required");
        return NextResponse.redirect(workspaceUrl);
      }
    }
  }

  if (claims && ["/login", "/signup"].includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/community/:path*", "/login", "/signup"],
};
