const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" };
const METHODS = new Set(["LinkedIn", "WhatsApp", "Email", "Zoom", "Discord", "Instagram", "Other"]);
const MAX_BODY = 12 * 1024;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function clean(value, max) {
  return typeof value === "string" ? value.trim().replace(/\u0000/g, "").slice(0, max) : "";
}
function allowedOrigin(request, env) {
  const origin = request.headers.get("Origin");
  const allowed = (env.ALLOWED_ORIGINS || "https://amanmathur.in")
    .split(",").map(value => value.trim()).filter(Boolean);
  return !!origin && allowed.includes(origin);
}
function parseWebUrl(value) {
  let candidate = value.trim();
  if (!candidate) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) candidate = "https://" + candidate;
  try {
    const url = new URL(candidate);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) return null;
    return url;
  } catch { return null; }
}
function validEmail(value) {
  const address = value.trim().replace(/^mailto:/i, "").split("?")[0];
  if (address.length > 254 || /\s/.test(address) || (address.match(/@/g) || []).length !== 1) return false;
  const [local, domain] = address.split("@");
  if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!domain || domain.length > 253 || !domain.includes(".")) return false;
  const labels = domain.split(".");
  if (labels.some(label => !label || label.length > 63 || !/^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u.test(label))) return false;
  return labels[labels.length - 1].length >= 2;
}
function validateContact(method, raw) {
  const value = raw.trim();
  if (!value) return "Please enter your contact detail.";
  if (value.length > 180) return "Please keep your contact detail under 180 characters.";
  if (/[\u0000-\u001F\u007F]/.test(value)) return "Please remove line breaks or control characters.";

  if (method === "LinkedIn") {
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    const validHost = host === "linkedin.com" || host === "www.linkedin.com" || /^[a-z]{2}\.linkedin\.com$/.test(host || "");
    if (url && validHost && /^\/in\/[^/]+\/?$/.test(url.pathname)) return null;
    if (url && host === "lnkd.in") return "Please provide your direct linkedin.com/in profile URL instead of a shortened link.";
    return "Enter a direct LinkedIn profile URL, such as linkedin.com/in/username.";
  }

  if (method === "WhatsApp") {
    const digits = value.replace(/[\s().-]/g, "");
    if (/^\+?[1-9]\d{6,14}$/.test(digits)) return null;
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    if (url && host === "wa.me") {
      if (/^\/[1-9]\d{6,14}\/?$/.test(url.pathname)) return null;
      if (/^\/message\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) return null;
    }
    if (url && host === "api.whatsapp.com" && url.pathname === "/send") {
      const phone = url.searchParams.get("phone") || "";
      if (/^[1-9]\d{6,14}$/.test(phone)) return null;
    }
    return "Enter an international phone number, wa.me chat link or WhatsApp Business short link.";
  }

  if (method === "Email") {
    return validEmail(value) ? null : "Enter a valid email address.";
  }

  if (method === "Zoom") {
    const meetingId = value.replace(/[\s-]/g, "");
    if (/^[1-9]\d{8,10}$/.test(meetingId)) return null;
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    const validHost = host === "zoom.us" || /^([a-z0-9-]+\.)+zoom\.us$/.test(host || "");
    if (url && validHost && (/^\/j\/[1-9]\d{8,10}\/?$/.test(url.pathname) || /^\/my\/[a-z0-9][a-z0-9.-]{2,39}\/?$/i.test(url.pathname))) return null;
    return "Enter a Zoom meeting ID, zoom.us/j/… meeting link or zoom.us/my/… personal link.";
  }


  if (method === "Discord") {
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    if (url && (host === "discord.com" || host === "discordapp.com") && /^\/users\/\d{17,20}\/?$/.test(url.pathname)) return null;
    const username = value.replace(/^@/, "");
    const validUsername = username.length >= 2 && username.length <= 32 &&
      /^[a-z0-9][a-z0-9_.]*[a-z0-9]$/i.test(username) &&
      !username.includes("..");
    return validUsername ? null : "Enter a Discord username or a discord.com/users/… profile link.";
  }

  if (method === "Instagram") {
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    if (url && (host === "instagram.com" || host === "www.instagram.com")) {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length === 1) {
        const handle = parts[0] || "";
        if (handle.length <= 30 && /^[A-Za-z0-9._]+$/.test(handle) && !handle.startsWith(".") && !handle.endsWith(".") && !handle.includes("..")) return null;
      }
    }
    const username = value.replace(/^@/, "");
    const validUsername = username.length >= 1 && username.length <= 30 &&
      /^[A-Za-z0-9._]+$/.test(username) && !username.startsWith(".") && !username.endsWith(".") && !username.includes("..");
    return validUsername ? null : "Enter an Instagram username or direct instagram.com profile link.";
  }

  if (method === "Other") {
    if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
      if (!parseWebUrl(value)) return "If you enter a link, use a valid http:// or https:// URL.";
    } else if (/^(?:www\.)?[^\s/]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(value)) {
      if (!parseWebUrl(value)) return "Please enter a valid website link.";
    }
    return null;
  }
  return "Please select a valid contact method.";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/contact") return json({ error: "Not found." }, 404);
    if (request.method === "OPTIONS") {
      if (!allowedOrigin(request, env)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": request.headers.get("Origin"),
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
        "access-control-max-age": "86400",
        "vary": "Origin"
      }});
    }
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
    if (!allowedOrigin(request, env)) return json({ error: "Request origin not allowed." }, 403);
    if (env.CONTACT_FORM_ENABLED !== "true") return json({ error: "The contact form is temporarily closed." }, 503);
    if (!env.CONTACT_BUCKET) return json({ error: "Storage is not configured." }, 503);

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) return json({ error: "Invalid content type." }, 415);
    const length = Number(request.headers.get("content-length") || 0);
    if (length > MAX_BODY) return json({ error: "Request is too large." }, 413);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ error: "Request is too large." }, 413);
      body = JSON.parse(raw);
    } catch { return json({ error: "Invalid request." }, 400); }

    if (clean(body.website, 120)) return json({ ok: true });
    const name = clean(body.name, 80);
    const method = clean(body.method, 20);
    const contact = typeof body.contact === "string" ? body.contact.trim() : "";
    const message = clean(body.message, 1000);
    const token = clean(body.turnstileToken, 2048);
    if (name.length < 2 || !METHODS.has(method) || !token)
      return json({ error: "Please check the required fields and security verification." }, 400);
    if (/[\r\n]/.test(name)) return json({ error: "Please check your name." }, 400);
    const contactError = validateContact(method, contact);
    if (contactError) return json({ error: contactError }, 400);

    if (!env.TURNSTILE_SECRET) return json({ error: "Security verification is not configured." }, 503);
    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP") || ""
      })
    });
    if (!verify.ok) return json({ error: "Security verification is temporarily unavailable." }, 502);
    const verification = await verify.json();

const origin = request.headers.get("Origin");
const originHostname = origin
  ? new URL(origin).hostname.toLowerCase()
  : "";

const allowedTurnstileHostnames = new Set([
  "amanmathur.in",
  "www.amanmathur.in",
  "development.amanmathur.in"
]);

if (
  !verification.success ||
  verification.action !== "contact_request" ||
  !originHostname ||
  !allowedTurnstileHostnames.has(originHostname) ||
  verification.hostname?.toLowerCase() !== originHostname
) {
  return json({
    error: "Security verification failed. Please try again."
  }, 400);
}

    const id = crypto.randomUUID();
    const now = new Date();
    const key = `contact-requests/${now.getUTCFullYear()}/${String(now.getUTCMonth()+1).padStart(2,"0")}/${id}.json`;
    const record = { id, submittedAt: now.toISOString(), name, preferredMethod: method, contact, message };
    await env.CONTACT_BUCKET.put(key, JSON.stringify(record, null, 2), {
      httpMetadata: { contentType: "application/json; charset=utf-8", cacheControl: "private, no-store" },
      customMetadata: { submittedAt: now.toISOString(), recordType: "contact-request" }
    });
    return json({ ok: true }, 201);
  }
};
