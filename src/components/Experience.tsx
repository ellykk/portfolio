"use client";

import { Expand } from "lucide-react";
import { useState } from "react";
import { experience, type Highlight } from "@/data/portfolio";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { HighlightModal } from "@/components/HighlightModal";

export function Experience() {
  const [active, setActive] = useState<Highlight | null>(null);

  return (
    <Card as="section" aria-labelledby="experience-title">
      <SectionTitle id="experience-title">Experience</SectionTitle>
      <ol className="relative ml-2 space-y-6 border-l border-border pl-6">
        {experience.map(({ role, org, period, certificate }) => {
          const body = (
            <>
              <h3 className="font-sans text-[15px] font-semibold text-text transition-colors group-hover:text-primary">
                {role}
              </h3>
              <p className="text-sm text-text-muted">{org}</p>
              <p className="mt-0.5 text-xs font-medium tracking-wide text-accent-text">
                {period}
              </p>
              {certificate && (
                <span className="mt-1 inline-flex items-center gap-1 text-xs text-text-muted transition-colors group-hover:text-primary">
                  <Expand className="size-3.5" aria-hidden="true" />
                  View certificate
                </span>
              )}
            </>
          );

          return (
            <li key={`${role}-${org}`} className="relative">
              <span
                className="absolute top-1.5 -left-[31px] size-2.5 rounded-full bg-primary ring-4 ring-surface"
                aria-hidden="true"
              />
              {certificate ? (
                <button
                  type="button"
                  onClick={() => setActive(certificate)}
                  aria-haspopup="dialog"
                  className="group block text-left"
                >
                  {body}
                </button>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ol>

      <HighlightModal highlight={active} onClose={() => setActive(null)} />
    </Card>
  );
}
