"use client";

const ANON_KEY = "ff_anon_id";

export function getAnonId(): string {
  if (typeof window === "undefined") return "ssr";
  let id = localStorage.getItem(ANON_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(ANON_KEY, id);
  }
  return id;
}

type Payload = Record<string, unknown>;

async function post(endpoint: string, body: Payload) {
  try {
    const anon_id = getAnonId();
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ anon_id, ...body }),
      keepalive: true,
    });
  } catch {
    // Silent fail — never break UX for analytics.
  }
}

export const track = {
  landing: () => post("/api/events/visit", { event_type: "landing_view" }),
  cameraPromptShown: () => post("/api/events/visit", { event_type: "camera_prompt_shown" }),
  cameraAllowed: () => post("/api/events/visit", { event_type: "camera_allowed" }),
  cameraDenied: () => post("/api/events/visit", { event_type: "camera_denied" }),
  reveal: (archetypeId: string, duration_ms: number) =>
    post("/api/events/prediction", { archetype_id: archetypeId, duration_ms }),
  exportClick: (archetypeId: string, withFace: boolean, format: "story" | "square") =>
    post("/api/events/export", {
      archetype_id: archetypeId,
      with_face: withFace,
      format,
      status: "clicked",
    }),
  exportSuccess: (archetypeId: string, withFace: boolean, format: "story" | "square") =>
    post("/api/events/export", {
      archetype_id: archetypeId,
      with_face: withFace,
      format,
      status: "success",
    }),
  exportFailed: (archetypeId: string, withFace: boolean, format: "story" | "square") =>
    post("/api/events/export", {
      archetype_id: archetypeId,
      with_face: withFace,
      format,
      status: "failed",
    }),
  shareAttempt: (channel: string, archetypeId?: string) =>
    post("/api/events/share", { channel, status: "attempted", archetype_id: archetypeId }),
  shareConfirm: (channel: string, archetypeId?: string) =>
    post("/api/events/share", { channel, status: "confirmed", archetype_id: archetypeId }),
};
