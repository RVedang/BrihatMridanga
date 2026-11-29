import Link from "next/link";
import Image from "next/image";
import { isConfigured } from "@/lib/supabase";
import { currentSession } from "@/lib/auth";
import { AuthNav } from "@/components/auth-nav";
import { Navigation } from "@/components/navigation";

export async function SiteHeader() {
  let signedIn = false;
  let showPortal = false;
  if (isConfigured()) {
    try {
      const { user, profile } = await currentSession();
      signedIn = Boolean(user);
      showPortal =
        profile?.role === "admin" || profile?.role === "temple_coordinator";
    } catch {
      signedIn = false;
      showPortal = false;
    }
  }
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Brihat Mridanga home">
        <span className="brand-logo">
          <Image
            className="brand-logo-artwork"
            src="/brand/iskcon-group-of-temples.png"
            alt="Srila Prabhupada’s ISKCON Group of Temples"
            width={1804}
            height={872}
            sizes="280px"
            preload
          />
        </span>
      </Link>
      <span className="header-app-name" aria-hidden="true">
        <span>Brihat</span>
        <span>Mridanga</span>
      </span>
      <AuthNav signedIn={signedIn} showPortal={showPortal} />
      <Navigation />
    </header>
  );
}
