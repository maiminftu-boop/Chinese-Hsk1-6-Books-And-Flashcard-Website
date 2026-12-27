import { recordAnalyticsEvent } from "@/lib/admin/analytics";
import { allowInMemory, getClientIp } from "@/lib/auth/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!allowInMemory("analyticsIp", getClientIp(request))) {
    return Response.json({ ok: false }, { status: 429 });
  }
  try {
    const body = await request.json();
    const type = body.type === "performance" ? "performance" : "visit";
    await recordAnalyticsEvent({
      type,
      path: String(body.path || "/").slice(0, 300),
      referrer: String(body.referrer || "").slice(0, 500),
      userAgent: (request.headers.get("user-agent") || "").slice(0, 400),
      metrics: sanitizeMetrics(body.metrics),
    });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  return Response.json({ ok: true });
}

function sanitizeMetrics(metrics) {
  if (!metrics || typeof metrics !== "object") return {};
  return {
    loadMs: Math.max(0, Math.round(Number(metrics.loadMs) || 0)),
    domReadyMs: Math.max(0, Math.round(Number(metrics.domReadyMs) || 0)),
  };
}
