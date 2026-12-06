import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const pathname = request.nextUrl.pathname;
  const isProtectedDashboard = pathname.startsWith("/dashboard");
  const isProtectedAdmin = pathname.startsWith("/admin");

  // If Supabase env vars are not configured yet, fail closed on protected routes
  if (!url || !anonKey) {
    if (isProtectedAdmin) {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }
    if (isProtectedDashboard) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedDashboard && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isProtectedAdmin) {
    if (!user) {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_blocked")
      .eq("id", user.id)
      .single();

    if (!profile || profile.is_blocked || profile.role !== "admin") {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }
  }

  return supabaseResponse;
}
