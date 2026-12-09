import { createFileRoute } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { ModernShell } from "@/components/ModernShell";
import { WaveCard } from "@/components/SiteHeader";
import { ContactForm } from "@/components/ContactForm";

export const Route = createFileRoute("/v2/contact")({
  head: () => ({ meta: [{ title: "Connect with Me — Aman Mathur" }, { name: "description", content: "Send a contact request and choose your preferred way to get in touch." }] }),
  component: V2Contact,
});

function V2Contact() {
  return (
    <ModernShell>
      <div className="mx-auto max-w-3xl">
        <WaveCard>
          <div className="flex flex-col items-center px-6 pb-4 pt-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[image:var(--gradient-icon)] text-primary-foreground"><MessageSquare className="h-7 w-7" /></div>
            <h1 className="mt-4 font-serif text-4xl">Connect with Me</h1>
            <p className="mt-2 text-muted-foreground">Send a contact request and choose your preferred way to get in touch.</p>
          </div>
          <ContactForm compact />
        </WaveCard>
      </div>
    </ModernShell>
  );
}
