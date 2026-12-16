import { SocialLinks, type SocialUrls } from "@/components/shared/social-links";

/** Site footer. The root layout passes the values it has already loaded. */
export function Footer({
  viewCount,
  ...socialUrls
}: SocialUrls & { viewCount: string }) {
  return (
    <footer
      className="border-t border-border/20 px-6 py-4"
      style={{ viewTransitionName: "site-footer" }}
    >
      <div className="app-shell flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
        <span>&copy; {new Date().getFullYear()} Thu Rein Htet</span>

        <div className="flex items-center gap-3">
          <span>{viewCount} views</span>
          <span aria-hidden="true" className="text-muted-foreground">
            ·
          </span>
          <SocialLinks {...socialUrls} />
        </div>
      </div>
    </footer>
  );
}
