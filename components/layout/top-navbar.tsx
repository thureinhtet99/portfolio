"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, MessageSquare, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BiQuestionMark } from "react-icons/bi";
import { FaCode, FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { MdOutlineTimeline } from "react-icons/md";
import { imageCards, navLinks, routeLabels } from "./data/nav-links";

const moreLinks = [
  {
    href: "/timeline",
    label: "Timeline",
    description: "A collection of milestones",
    icon: MdOutlineTimeline,
  },
  {
    href: "/leave-a-note",
    label: "Leave a Note",
    description: "Leave me a message",
    icon: MessageSquare,
  },
];

export function TopNavbar({
  viewCount = "0",
  githubUrl = "",
  linkedinUrl = "",
  emailUrl = "",
  questsImage = null,
}: {
  viewCount?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  emailUrl?: string;
  /** Newest quest photo (or video frame) for the Quests card; null shows an icon. */
  questsImage?: string | null;
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const segments = pathname.split("/").filter(Boolean);

  const isAdmin = segments[0] === "admin";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const isMoreActive = moreLinks.some((link) => isActive(link.href));

  if (isAdmin) return null;

  return (
    <nav
      className="sticky top-0 z-50 bg-transparent backdrop-blur-md pt-3"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="app-shell flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-1">
          <Link
            href="/"
            className="text-base text-primary hover:text-muted-foreground transition-colors shrink-0"
          >
            ~
          </Link>
          {segments.map((segment, i) => {
            const href = `/${segments.slice(0, i + 1).join("/")}`;
            const label = routeLabels[segment] || segment;
            return (
              <span key={href} className="flex items-center">
                <span>/</span>
                <Link
                  href={href}
                  className="text-base text-primary hover:text-muted-foreground transition-colors"
                >
                  {label}
                </Link>
              </span>
            );
          })}
          <span>/</span>
          <span className="inline-block h-4 w-2 animate-pulse-slow bg-primary" />
        </div>

        <div className="flex items-center gap-6 sm:gap-10">
          {/* Desktop nav */}
          <div className="hidden items-center gap-10 sm:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm transition-colors hover:bg-primary hover:text-background",
                  isActive(link.href) ? "text-white" : "",
                )}
              >
                {link.label}
              </Link>
            ))}

            {/* More dropdown */}
            <DropdownMenu open={moreOpen} onOpenChange={setMoreOpen}>
              <DropdownMenuTrigger
                className={cn(
                  "text-sm transition-colors hover:text-background hover:bg-primary flex items-center gap-1 border-none outline-none cursor-pointer",
                  isMoreActive ? "text-white" : "text-muted-foreground",
                )}
              >
                More
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    moreOpen && "rotate-180",
                  )}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={16}
                className="flex w-auto h-50 gap-2 rounded-md border border-muted-foreground/10 p-2"
              >
                {/* Left: Image cards */}
                <div className="flex gap-2">
                  {imageCards.map((card) => (
                    <DropdownMenuItem
                      key={card.href}
                      asChild
                      className="group data-highlighted:bg-transparent"
                    >
                      <Link
                        href={card.href}
                        className="relative flex h-auto w-50 flex-col justify-end overflow-hidden rounded-md cursor-pointer"
                      >
                        {questsImage ? (
                          <Image
                            src={questsImage}
                            alt=""
                            fill
                            sizes="200px"
                            className="object-cover transition-transform duration-300 group-data-highlighted:scale-105"
                          />
                        ) : (
                          <div className="flex items-center justify-center transition-transform duration-300 group-data-highlighted:scale-150">
                            <BiQuestionMark aria-hidden="true" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40" />
                        <div className="relative z-10 flex flex-col p-2 text-white">
                          <span className="w-fit text-sm font-medium transition-colors group-data-highlighted:bg-primary group-data-highlighted:text-background">
                            {card.label}
                          </span>
                          <div className="text-xs">{card.description}</div>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </div>

                {/* Right: Icon list */}
                <div className="flex flex-col justify-start gap-3">
                  {moreLinks.map((link) => (
                    <DropdownMenuItem
                      key={link.href}
                      asChild
                      className="group data-highlighted:bg-transparent"
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center px-2 text-sm cursor-pointer",
                          isActive(link.href)
                            ? "text-white"
                            : "text-muted-foreground",
                        )}
                      >
                        <link.icon
                          className={cn(
                            "h-6 w-6",
                            isActive(link.href)
                              ? "text-white"
                              : "text-muted-foreground",
                          )}
                        />
                        <div className="flex flex-col">
                          <span className="w-fit transition-colors group-data-highlighted:bg-primary group-data-highlighted:text-background">
                            {link.label}
                          </span>
                          <span className="text-xs">{link.description}</span>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="sm:hidden text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden shadow-lg shadow-black/10 sm:hidden"
          >
            <div className="flex flex-col gap-6 px-6 py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "transition-colors hover:bg-primary hover:text-background",
                    isActive(link.href)
                      ? "text-white"
                      : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {[...imageCards, ...moreLinks].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "transition-colors hover:bg-primary hover:text-background",
                    isActive(link.href)
                      ? "text-white"
                      : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Link>
              ))}

              <div className="flex items-center justify-between mt-6">
                <span className="text-xs">{viewCount} views</span>
                <div className="flex items-center gap-4">
                  {githubUrl && (
                    <Link
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      className="hover:text-primary transition-colors"
                    >
                      <FaGithub className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  )}
                  {linkedinUrl && (
                    <Link
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      className="hover:text-primary transition-colors"
                    >
                      <FaLinkedin className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  )}
                  {emailUrl && (
                    <Link
                      href={emailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Send email"
                      className="hover:text-primary transition-colors"
                    >
                      <FaEnvelope className="h-5 w-5" aria-hidden="true" />
                    </Link>
                  )}
                  <Link
                    href="https://github.com/thureinhtet99/portfolio"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View source code on GitHub"
                    className="hover:text-primary transition-colors"
                  >
                    <FaCode className="h-5 w-5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
