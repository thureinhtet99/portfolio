"use client";

import { TerminalDots } from "@/components/ui/terminal-dots";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const REDIRECT_SECONDS = 120;
const TYPE_SPEED = 35;

const ROUTES = [
  "/",
  "/about",
  "/projects",
  "/timeline",
  "/posts",
  "/quests",
  "/contact",
  "/leave-a-note",
];

export default function NotFound() {
  const router = useRouter();
  const pathname = usePathname() ?? "/unknown";

  const [typedPath, setTypedPath] = useState("");
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(REDIRECT_SECONDS);
  const [isRedirectCancelled, setIsRedirectCancelled] = useState(false);

  const navigateBack = useCallback(() => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/");
    }
  }, [router]);

  // Typewriter animation
  useEffect(() => {
    let index = 0;
    let interval: number | undefined;

    const start = window.setTimeout(() => {
      setTypedPath("");
      setIsTypingComplete(false);

      interval = window.setInterval(() => {
        index++;

        if (index > pathname.length) {
          clearInterval(interval);
          setIsTypingComplete(true);
          return;
        }

        setTypedPath(pathname.slice(0, index));
      }, TYPE_SPEED);
    }, 300);

    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [pathname]);

  // Redirect countdown
  useEffect(() => {
    if (!isTypingComplete || isRedirectCancelled) return;

    if (remainingSeconds <= 0) {
      navigateBack();
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTypingComplete, isRedirectCancelled, remainingSeconds, navigateBack]);

  return (
    <div className="page-shell flex min-h-[80vh] items-center justify-center px-3 py-10 sm:px-4 sm:py-16">
      <div className="w-full max-w-2xl overflow-hidden rounded-md border border-muted-foreground/20">
        {/* Header */}
        <div className="flex items-center gap-2 px-2 py-2 text-sm sm:px-3 sm:py-2.5">
          <TerminalDots />

          <span className="ml-2 truncate text-xs">
            guest@thureinhtet:~{pathname}
          </span>
        </div>

        {/* Body */}
        <div className="space-y-3 px-3 py-4 text-sm leading-relaxed sm:px-5 sm:py-6">
          <p className="flex flex-wrap gap-2">
            <span className="shrink-0 text-primary">guest@thureinhtet:~$</span>
            <span className="break-all">cd {typedPath}</span>
          </p>

          {isTypingComplete && (
            <>
              <div className="mb-10">
                <p>No such file or directory</p>

                <p>
                  404 — this page doesn&apos;t exist, was moved, or never did.
                </p>
              </div>
              <p className="flex flex-wrap items-center justify-center my-4">
                <span>ls ./routes</span>
              </p>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3 sm:gap-x-6">
                {ROUTES.map((route) => (
                  <Link
                    key={route}
                    href={route}
                    className="inline-block truncate hover:bg-primary hover:text-background"
                  >
                    {route === "/" ? "~" : route}
                  </Link>
                ))}
              </div>

              <p className="flex flex-wrap items-center justify-center my-4">
                <button
                  type="button"
                  onClick={navigateBack}
                  className="hover:bg-primary hover:text-background"
                >
                  cd -
                </button>

                <span># go back</span>
              </p>

              <p className="pt-4 text-xs">
                {isRedirectCancelled ? (
                  "redirect cancelled."
                ) : (
                  <>
                    auto-redirecting in{" "}
                    <span className="tabular-nums text-primary text-sm sm:text-base">
                      {remainingSeconds}s
                    </span>{" "}
                    <button
                      type="button"
                      onClick={() => setIsRedirectCancelled(true)}
                      className="underline hover:bg-primary hover:text-background"
                    >
                      cancel
                    </button>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
