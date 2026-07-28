import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionHeading } from "@/components/ui/section-heading";
import { Textarea } from "@/components/ui/textarea";
import { useSiteContent } from "@/hooks/use-site-content";
import { supabase } from "@/integrations/supabase/client";
import { telHref, waHref } from "@/lib/site-config";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().max(150).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please tell us a little more").max(1500),
});

type FormValues = z.infer<typeof schema>;

export function ContactSection() {
  const { contact, hours } = useSiteContent();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "" },
  });

  const onSubmit = async (values: FormValues) => {
    const { error } = await supabase.from("contact_messages").insert({
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      subject: values.subject || null,
      message: values.message,
    });

    if (error) {
      toast.error("We couldn't send your message. Please try calling us instead.");
      return;
    }

    setSent(true);
    reset();
    toast.success("Thank you! We'll get back to you shortly.");
  };

  const details = [
    {
      icon: MapPin,
      label: "Visit the store",
      lines: contact.address_lines,
      href: contact.map_link,
    },
    {
      icon: Phone,
      label: "Call us",
      lines: contact.phones,
      href: telHref(contact.phones[0]),
    },
    { icon: Mail, label: "Email", lines: [contact.email], href: `mailto:${contact.email}` },
    { icon: Clock, label: "Business hours", lines: [hours.weekday, hours.sunday] },
  ];

  return (
    <section className="section-padding bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="We'd love to hear from you"
          description="Call, message on WhatsApp, or send us a note — we usually reply the same day."
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <Reveal className="space-y-4">
            {details.map((d) => (
              <article
                key={d.label}
                className="card-lift grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <d.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-button text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {d.label}
                  </h3>
                  <div className="mt-2 space-y-0.5 text-sm">
                    {d.lines.map((line) => (
                      <p key={line} className="break-words">
                        {d.href ? (
                          <a
                            href={d.href}
                            target={d.href.startsWith("http") ? "_blank" : undefined}
                            rel="noreferrer noopener"
                            className="transition-colors hover:text-primary"
                          >
                            {line}
                          </a>
                        ) : (
                          line
                        )}
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            ))}

            <div className="grid gap-3 sm:grid-cols-3">
              <Button asChild>
                <a href={telHref(contact.phones[0])}>
                  <Phone /> Call
                </a>
              </Button>
              <Button variant="gold" asChild>
                <a href={waHref(contact.whatsapp)} target="_blank" rel="noreferrer noopener">
                  <MessageCircle /> WhatsApp
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={`mailto:${contact.email}`}>
                  <Mail /> Email
                </a>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
              {sent ? (
                <div className="py-10 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-primary">
                    <Send className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold">Message received</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Thank you for writing to us. Our team will respond shortly.
                  </p>
                  <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Your name" error={errors.name?.message} id="name">
                      <Input id="name" autoComplete="name" {...register("name")} />
                    </Field>
                    <Field label="Email" error={errors.email?.message} id="email">
                      <Input id="email" type="email" autoComplete="email" {...register("email")} />
                    </Field>
                    <Field label="Phone (optional)" error={errors.phone?.message} id="phone">
                      <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
                    </Field>
                    <Field label="Subject (optional)" error={errors.subject?.message} id="subject">
                      <Input id="subject" {...register("subject")} />
                    </Field>
                  </div>
                  <Field label="How can we help?" error={errors.message?.message} id="message">
                    <Textarea id="message" rows={5} {...register("message")} />
                  </Field>
                  <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                    {isSubmitting ? "Sending…" : "Send Message"}
                  </Button>
                </form>
              )}
            </div>
          </Reveal>
        </div>

        <Reveal variant="scale" className="mt-10">
          <div className="overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-card)]">
            <iframe
              title="The Book Barn location on Google Maps"
              src={contact.map_embed_url}
              width="100%"
              height="420"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ border: 0 }}
              allowFullScreen
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="font-button text-xs tracking-wide">
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
