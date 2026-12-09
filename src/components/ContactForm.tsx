import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check, Gamepad2, Instagram, Link2, Mail, MessageSquare,
  MoreHorizontal, Send, User, Video,
} from "lucide-react";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string;
        theme?: "light" | "dark" | "auto";
        action?: string;
        callback?: (token: string) => void;
        "expired-callback"?: () => void;
        "error-callback"?: () => void;
      }) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "0x4AAAAAAGlRxsuadzwd8a0Z";

const methods = [
  { id: "LinkedIn", label: "Linkedin", placeholder: "e.g., linkedin.com/in/yourprofile",
    hint: "Paste your direct public LinkedIn profile URL.",
    icon: <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[oklch(0.5_0.15_250)] text-lg font-bold text-primary-foreground">in</span> },
  { id: "WhatsApp", label: "WhatsApp", placeholder: "e.g., +91 98765 43210",
    hint: "Enter an international number or a WhatsApp chat/Business link.",
    icon: <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[oklch(0.72_0.18_150)] text-primary-foreground"><MessageSquare className="h-5 w-5" /></span> },
  { id: "Email", label: "Email", placeholder: "e.g., you@example.com",
    hint: "Enter an email address where I can reach you.",
    icon: <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/15 text-destructive"><Mail className="h-6 w-6" /></span> },
  { id: "Zoom", label: "Zoom", placeholder: "e.g., your Zoom email or ID",
    hint: "Enter a Zoom meeting ID or a meeting/personal link.",
    icon: <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><Video className="h-5 w-5" /></span> },
  { id: "Discord", label: "Discord", placeholder: "e.g., yourname",
    hint: "Enter your Discord username or a direct Discord profile link.",
    icon: <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[oklch(0.58_0.2_275)] text-primary-foreground"><Gamepad2 className="h-5 w-5" /></span> },
  { id: "Instagram", label: "Instagram", placeholder: "e.g., @yourhandle",
    hint: "Enter your Instagram username or direct profile link.",
    icon: <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[linear-gradient(45deg,oklch(0.8_0.17_80),oklch(0.62_0.24_15),oklch(0.55_0.22_310))] text-primary-foreground"><Instagram className="h-5 w-5" /></span> },
  { id: "Other", label: "Other", placeholder: "How should I reach you?",
    hint: "You can enter another contact detail or a website link.",
    icon: <span className="flex h-9 w-9 items-center justify-center text-foreground"><MoreHorizontal className="h-7 w-7" /></span> },
] as const;

type ContactMethod = (typeof methods)[number]["id"];

const req = <span className="text-destructive"> *</span>;
const inputCls = "w-full rounded-xl border border-input bg-background py-3 pl-14 pr-4 text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-3 focus:ring-primary/20";

function parseWebUrl(value: string): URL | null {
  let candidate = value.trim();
  if (!candidate) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  try {
    const url = new URL(candidate);
    if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function validEmail(value: string): boolean {
  const address = value.trim().replace(/^mailto:/i, "").split("?")[0] || "";
  if (address.length > 254 || /\s/.test(address) || (address.match(/@/g) || []).length !== 1) return false;
  const [local, domain] = address.split("@");
  if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (!domain || domain.length > 253 || !domain.includes(".")) return false;
  const labels = domain.split(".");
  if (labels.some((label) => !label || label.length > 63 || !/^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u.test(label))) return false;
  return (labels.at(-1)?.length || 0) >= 2;
}

function validateContact(method: ContactMethod, raw: string): string | null {
  const value = raw.trim();
  if (!value) return "Please enter your contact detail.";
  if (value.length > 180) return "Please keep your contact detail under 180 characters.";
  if (/[\u0000-\u001F\u007F]/.test(value)) return "Please remove line breaks or control characters.";

  if (method === "LinkedIn") {
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    const validHost = host === "linkedin.com" || host === "www.linkedin.com" || /^[a-z]{2}\.linkedin\.com$/.test(host || "");
    if (url && validHost && /^\/in\/[^/]+\/?$/.test(url.pathname)) return null;
    if (url && host === "lnkd.in") return "Please paste your direct linkedin.com/in profile URL instead of a shortened link.";
    return "Enter a direct LinkedIn profile URL, such as linkedin.com/in/username.";
  }
  if (method === "WhatsApp") {
    const digits = value.replace(/[\s().-]/g, "");
    if (/^\+?[1-9]\d{6,14}$/.test(digits)) return null;
    const url = parseWebUrl(value);
    const host = url?.hostname.toLowerCase();
    if (url && host === "wa.me" && (/^\/[1-9]\d{6,14}\/?$/.test(url.pathname) || /^\/message\/[A-Za-z0-9_-]+\/?$/.test(url.pathname))) return null;
    if (url && host === "api.whatsapp.com" && url.pathname === "/send" && /^[1-9]\d{6,14}$/.test(url.searchParams.get("phone") || "")) return null;
    return "Enter an international phone number, wa.me chat link or WhatsApp Business short link.";
  }
  if (method === "Email") return validEmail(value) ? null : "Enter a valid email address, for example name@example.com.";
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
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    if (!parseWebUrl(value)) return "If you enter a link, use a valid http:// or https:// URL.";
  } else if (/^(?:www\.)?[^\s/]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(value) && !parseWebUrl(value)) {
    return "Please enter a valid website link.";
  }
  return null;
}

const validContactMessages: Record<ContactMethod, string> = {
  LinkedIn: "LinkedIn profile link format looks valid.",
  WhatsApp: "WhatsApp contact detail format looks valid.",
  Email: "Email address format looks valid.",
  Zoom: "Zoom meeting or personal-link format looks valid.",
  Discord: "Discord username or profile link format looks valid.",
  Instagram: "Instagram username or profile link format looks valid.",
  Other: "Contact detail format looks acceptable.",
};

export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [method, setMethod] = useState<ContactMethod>("LinkedIn");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");
  const [validationError, setValidationError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const widgetContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const current = methods.find((item) => item.id === method) ?? methods[0]!;
  const contactValidationError = contact.trim() ? validateContact(method, contact) : null;
  const contactValidationMessage = contact.trim()
    ? contactValidationError ?? validContactMessages[method]
    : "";

  useEffect(() => {
    let disposed = false;
    let script: HTMLScriptElement | null = document.querySelector("#cloudflare-turnstile-script");

    const renderWidget = () => {
      if (disposed || !window.turnstile || !widgetContainer.current || widgetId.current) return;
      widgetId.current = window.turnstile.render(widgetContainer.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
        action: "contact_request",
        callback: (token) => {
          setTurnstileToken(token);
          setTurnstileError("");
        },
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => {
          setTurnstileToken("");
          setTurnstileError("Cloudflare verification could not load on this hostname. Please try the approved site address.");
        },
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else if (!script) {
      script = document.createElement("script");
      script.id = "cloudflare-turnstile-script";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", renderWidget);
      script.addEventListener("error", () => setTurnstileError("Cloudflare verification could not be loaded. Please refresh and try again."));
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", renderWidget);
    }

    return () => {
      disposed = true;
      script?.removeEventListener("load", renderWidget);
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");
    const detailError = validateContact(method, contact);
    if (name.trim().length < 2 || name.trim().length > 80) {
      setValidationError("Please enter your name (2–80 characters).");
      return;
    }
    if (/[\r\n]/.test(name)) {
      setValidationError("Please check your name.");
      return;
    }
    if (detailError) {
      setValidationError(detailError);
      return;
    }
    if (message.length > 300) {
      setValidationError("Please keep your message within 300 characters.");
      return;
    }
    if (!turnstileToken) {
      setValidationError("Please complete the Cloudflare human verification.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          method,
          contact: contact.trim(),
          message: message.trim(),
          website,
          turnstileToken,
        }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; ok?: boolean };
      if (!response.ok || !result.ok) {
        setValidationError(result.error || "Your request could not be submitted. Please try again.");
        if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
        setTurnstileToken("");
        return;
      }
      setSent(true);
    } catch {
      setValidationError("Unable to connect right now. Please check your connection and try again.");
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
      setTurnstileToken("");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="bg-card px-6 py-16 text-center sm:px-10">
        <Check className="mx-auto h-14 w-14 text-success-ink" />
        <p className="mt-4 text-2xl font-bold">Request sent!</p>
        <p className="mt-2 text-muted-foreground">Thanks — I'll get back to you via {current.label}.</p>
      </div>
    );
  }

  return (
    <form
      className={cn(
        "bg-card px-6 pb-10 pt-6",
        compact
          ? "sm:px-10 [&_label.text-xl]:text-base [&_legend]:text-base [&_input]:py-2.5 [&_input]:text-base [&_textarea]:text-base [&_p.text-lg]:text-sm [&_button[type=submit]]:py-3 [&_button[type=submit]]:text-lg"
          : "sm:px-18",
      )}
      onSubmit={onSubmit}
    >
      <div className="space-y-5">
        <div>
          <label htmlFor="name" className="mb-3 block text-xl font-bold">Your Name{req}</label>
          <div className="relative">
            <User className="absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-foreground/70" />
            <input id="name" name="name" required maxLength={80} autoComplete="name" value={name}
              onChange={(event) => setName(event.target.value)} placeholder="Enter your full name" className={inputCls} />
          </div>
        </div>
        <fieldset>
          <legend className="mb-3 text-xl font-bold">Preferred Contact Method{req}</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {methods.map((item) => {
              const active = item.id === method;
              return (
                <label key={item.id} className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 px-2 py-3 transition",
                  active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40",
                )}>
                  <input type="radio" name="method" value={item.id} checked={active}
                    onChange={() => { setMethod(item.id); setValidationError(""); setContact(""); }}
                    className="sr-only" />
                  {item.icon}
                  <span className="text-base font-medium">{item.label}</span>
                  <span className={cn("flex h-6 w-6 items-center justify-center rounded-full border-2", active ? "border-primary" : "border-muted-foreground/50")}>
                    {active && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div>
          <label htmlFor="detail" className="mb-3 block text-xl font-bold">Your Contact Detail{req}</label>
          <div className="relative">
            <Link2 className="absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-foreground/70" />
            <input id="detail" name="contact" required maxLength={180} autoComplete="off" value={contact}
              onChange={(event) => { setContact(event.target.value); setValidationError(""); }}
              placeholder={current.placeholder} className={inputCls} />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
            {current.hint}
          </p>
          {contactValidationMessage && (
            <p className={cn(
              "mt-1 text-sm leading-relaxed",
              contactValidationError ? "text-destructive" : "text-[hsl(145_35%_32%)] dark:text-[hsl(145_40%_65%)]",
            )} role="status" aria-live="polite">
              {contactValidationMessage}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="msg" className="mb-3 block text-xl font-bold">Message (Optional)</label>
          <div className="relative">
            <MessageSquare className="absolute left-5 top-4 h-6 w-6 text-foreground/70" />
            <textarea id="msg" name="message" rows={3} maxLength={300} value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="A short message (e.g., purpose, course, etc.)" className={inputCls} />
          </div>
          <p className="mt-1 text-right text-lg text-muted-foreground">{message.length} / 300</p>
        </div>

        <div className="rounded-xl border-l-4 border-primary/70 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          <p className="mb-1 font-semibold text-foreground">Your details aren't public</p>
          <p>
            This form stores submissions privately so I can follow up. Your contact details won't be displayed on this website. Your details are private and will only be used to connect with you.
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-xl justify-center">
          <div ref={widgetContainer} className="min-h-[65px]" />
        </div>
        {turnstileError && <p className="text-center text-sm text-destructive" role="status">{turnstileError}</p>}

        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
          value={website} onChange={(event) => setWebsite(event.target.value)}
          className="absolute -left-[10000px] h-px w-px opacity-0" />

        {validationError && <p className="text-center text-sm text-destructive" role="alert">{validationError}</p>}

        <button type="submit" disabled={!turnstileToken || submitting}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 text-2xl font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">
          <Send className="h-6 w-6" /> {submitting ? "Sending..." : "Send Request"}
        </button>
      </div>
    </form>
  );
}
