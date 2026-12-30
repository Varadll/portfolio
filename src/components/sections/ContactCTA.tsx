import { ArrowRight, Mail } from "lucide-react";
import Container from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import type { SiteSettings } from "@/types/portfolio";

export default function ContactCTA({ settings }: { settings: SiteSettings }) {
  const email = settings.social_links.email;
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="rounded-3xl bg-primary px-6 py-14 text-bg sm:px-12">
          <h2 className="max-w-2xl font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
            Hiring, or have a product to build?
          </h2>
          <p className="mt-4 max-w-xl text-lg text-bg/70">
            Tell me about the role or the project, and what you need from me.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/contact" size="lg" className="bg-bg text-primary hover:bg-bg/90">
              Send a message <ArrowRight size={18} />
            </ButtonLink>
            {email && (
              <ButtonLink
                href={`mailto:${email}`}
                size="lg"
                variant="outline"
                className="border-bg/30 text-bg hover:border-bg/70 hover:bg-transparent"
              >
                <Mail size={18} /> {email}
              </ButtonLink>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
