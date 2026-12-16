import type { ComponentType } from "react";
import { FaCode, FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { ExternalLink } from "./external-link";

export type SocialUrls = {
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  emailUrl?: string | null;
};

const SOURCE_CODE_URL = "https://github.com/thureinhtet99/portfolio";

type Item = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

/** Icon links to the owner's profiles (from settings) and the site's source code. */
export function SocialLinks({ githubUrl, linkedinUrl, emailUrl }: SocialUrls) {
  const candidates: (Item | null)[] = [
    githubUrl
      ? { href: githubUrl, label: "GitHub profile", icon: FaGithub }
      : null,
    linkedinUrl
      ? { href: linkedinUrl, label: "LinkedIn profile", icon: FaLinkedin }
      : null,
    emailUrl ? { href: emailUrl, label: "Send email", icon: FaEnvelope } : null,
    {
      href: SOURCE_CODE_URL,
      label: "View source code on GitHub",
      icon: FaCode,
    },
  ];
  const items = candidates.filter((item) => item !== null);

  return (
    <div className="flex items-center gap-4">
      {items.map(({ href, label, icon: Icon }) => (
        <ExternalLink
          key={label}
          href={href}
          aria-label={label}
          title={label}
          className="transition-colors hover:text-primary"
        >
          <Icon className="size-5" aria-hidden="true" />
        </ExternalLink>
      ))}
    </div>
  );
}
