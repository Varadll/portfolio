import Image from "next/image";
import { Award, ArrowUpRight } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import type { Certification } from "@/types/portfolio";

function CertBody({ cert }: { cert: Certification }) {
  return (
    <>
      {cert.badge_image_url ? (
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white">
          <Image src={cert.badge_image_url} alt="" fill sizes="48px" className="object-contain p-1" />
        </div>
      ) : (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <Award size={22} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold leading-snug">{cert.name}</h3>
        <p className="text-sm text-muted">
          {cert.issuer}
          {cert.issue_date &&
            ` · ${new Date(cert.issue_date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`}
        </p>
      </div>
      {cert.credential_url && <ArrowUpRight size={16} className="shrink-0 text-muted group-hover:text-accent" />}
    </>
  );
}

export default function Certifications({ certifications }: { certifications: Certification[] }) {
  if (certifications.length === 0) return null;

  const cls = "flex items-center gap-4 rounded-2xl border border-border bg-card p-4";
  return (
    <section id="certifications" className="border-t border-border py-20 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Credentials" title="Certifications" />
        <div className="grid gap-4 sm:grid-cols-2">
          {certifications.map((cert) =>
            cert.credential_url ? (
              <a
                key={cert.id}
                href={cert.credential_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${cert.name}: view credential`}
                className={`${cls} lift group hover:border-primary/25`}
              >
                <CertBody cert={cert} />
              </a>
            ) : (
              <div key={cert.id} className={cls}>
                <CertBody cert={cert} />
              </div>
            )
          )}
        </div>
      </Container>
    </section>
  );
}
