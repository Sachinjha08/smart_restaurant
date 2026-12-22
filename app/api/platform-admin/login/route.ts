import { createAdminSession, isPlatformAdmin, platformAdminCookie, verifyAdminCredentials } from "@/lib/platform-admin-auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return Response.json({ authenticated: isPlatformAdmin(request) });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!verifyAdminCredentials(String(body.email ?? ""), String(body.password ?? ""))) {
      return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    const session = createAdminSession(String(body.email));
    const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
    return Response.json({ authenticated: true }, { headers: { "Set-Cookie": `${platformAdminCookie}=${session.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${session.maxAge}${secure}` } });
  } catch (error) {
    const message = error instanceof Error && error.message.includes("not configured") ? "Platform admin login is not configured on the server." : "Could not sign in to the platform admin page.";
    return Response.json({ error: message }, { status: 503 });
  }
}

export async function DELETE() {
  return Response.json({ authenticated: false }, { headers: { "Set-Cookie": `${platformAdminCookie}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0` } });
}
