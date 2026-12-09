"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import {
  nearestTemple,
  marathonCategories,
  type MarathonCategory,
  type MarathonStandings,
  type MarathonTemple,
} from "@/lib/marathon";
import { MarathonContact } from "./marathon-contact";
import styles from "./marathon-hero.module.css";

const titles = [
  "Marathon Announcement",
  "Śrīla Prabhupāda Quote",
  "Temple Standings",
];
const rankLabels = ["First place", "Second place", "Third place"] as const;

export function MarathonHero({
  initial,
  temples,
}: {
  initial: MarathonStandings;
  temples: MarathonTemple[];
}) {
  const [active, setActive] = useState(0);
  const [restart, setRestart] = useState(0);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const carousel = useRef<HTMLElement>(null);
  const [standings, setStandings] = useState(initial);
  const [category, setCategory] = useState<MarathonCategory>(marathonCategories[0]);
  const leaders = standings.rows
    .filter((row) => row.category === category)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, rankLabels.length);
  const reportingDate = standings.asOf && new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "long", timeZone: "UTC",
  }).format(new Date(standings.asOf));
  const [contact, setContact] = useState<MarathonTemple>();
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const resumeAfterHover = useRef(false);
  const [locating, setLocating] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [locationError, setLocationError] = useState("");
  const locationRequest = useRef(0);
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    if (hover || focused || contactOpen) return;
    const timer = window.setTimeout(
      () => {
        // The pointer may already be above the carousel when it hydrates.
        if (window.matchMedia("(any-hover: hover)").matches && carousel.current?.matches(":hover"))
          return;
        resumeAfterHover.current = false;
        setActive((n) => (n + 1) % 3);
      },
      resumeAfterHover.current ? 2500 : 5000,
    );
    return () => window.clearTimeout(timer);
  }, [active, restart, hover, focused, contactOpen]);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(
      /\/rest\/v1\/?$/,
      "",
    );
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return;
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const abort = new AbortController();
    let request = 0;
    refresh.current = async () => {
      const sequence = ++request;
      try {
        const response = await fetch("/api/marathon", {
          signal: abort.signal,
          cache: "no-store",
        });
        if (response.ok) {
          const result = await response.json();
          if (sequence === request && !abort.signal.aborted)
            setStandings(result);
        }
      } catch {
        /* Keep the most recent successful standings. */
      }
    };
    const channel = client
      .channel("marathon-standings")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "marathon_change" },
        () => refresh.current(),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") refresh.current();
      });
    const visible = () => {
      if (!document.hidden) refresh.current();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      abort.abort();
      document.removeEventListener("visibilitychange", visible);
      void client.removeChannel(channel);
    };
  }, []);
  useEffect(() => {
    if (!standings.refreshAt) return;
    const timer = window.setTimeout(
      () => refresh.current(),
      Math.max(1000, Date.parse(standings.refreshAt) - Date.now() + 150),
    );
    return () => window.clearTimeout(timer);
  }, [standings.refreshAt]);

  function go(index: number) {
    resumeAfterHover.current = false;
    setActive((index + 3) % 3);
    setRestart((n) => n + 1);
  }
  function locate() {
    const request = ++locationRequest.current;
    setContact(undefined);
    setLocationError("");
    setContactOpen(true);
    dialog.current?.showModal();
    if (!navigator.geolocation) {
      setLocationError("Location is unavailable in this browser. Please choose a centre from the directory.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== locationRequest.current) return;
        setLocating(false);
        const nearest = nearestTemple(temples, coords.latitude, coords.longitude);
        if (nearest) setContact(nearest);
        else setLocationError("We could not find a nearby centre. Please choose a centre from the directory.");
      },
      (error) => {
        if (request !== locationRequest.current) return;
        setLocating(false);
        setLocationError(error.code === 1
          ? "Location access is blocked. Allow location access in your browser and try again, or choose a centre from the directory."
          : error.code === 3
            ? "Finding your location took too long. Try again, or choose a centre from the directory."
            : "Your location could not be determined. Try again, or choose a centre from the directory.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  return (
    <section
      ref={carousel}
      className={styles.hero}
      aria-label="Book distribution marathon carousel"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        resumeAfterHover.current = true;
        setFocused(false);
        setHover(false);
        setRestart((n) => n + 1);
      }}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div
        className={styles.stage}
        data-announcement={active === 0 || undefined}
        data-quote={active === 1 || undefined}
        data-standings={active === 2 || undefined}
        onTouchStart={(e) => {
          const p = e.touches[0];
          touch.current = { x: p.clientX, y: p.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const p = e.changedTouches[0];
          const dx = p.clientX - start.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(p.clientY - start.y))
            go(active + (dx < 0 ? 1 : -1));
        }}
      >
        <div key={active} className={styles.slide} aria-label={titles[active]}>
          {active === 0 ? (
            <div className={styles.announcement}>
              <div className={styles.announcementCopy}>
                <p className={styles.announcementEyebrow}>
                  Book Distribution Marathon 2026
                </p>
                <h1 aria-label="Śrīla Prabhupāda's Book Marathon">
                  <span className={styles.nameLine}>Śrīla Prabhupāda&apos;s</span>
                  <span className={styles.marathonLine}>Book Marathon</span>
                </h1>
                <div className={styles.marathonDetails}>
                  <div>
                    <strong>{temples.length}</strong>
                    <span>Participating temples</span>
                  </div>
                  <div>
                    <strong>63</strong>
                    <span>Day marathon window</span>
                  </div>
                  <p className={styles.scheduleNote}>
                    Each temple follows its own marathon schedule within this window.
                  </p>
                </div>
                <div className={styles.ctas}>
                  <Link
                    className={styles.templeAction}
                    href="/participating-temples"
                  >
                    Participating Temples
                  </Link>
                  <button
                    className={styles.contactAction}
                    type="button"
                    onClick={locate}
                  >
                    Contact Nearest Centre
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className={styles.artworkFrame}>
                <img
                  className={styles.artwork}
                  src="/home/marathon-announcement.webp"
                  alt="Bhagavad-gītā As It Is standing on a horizontally laid Kṛṣṇa book, both by Śrīla Prabhupāda"
                />
              </div>
            </div>
          ) : active === 2 ? (
            <div className={styles.weeklySlide}>
              <h2>Temple Standings</h2>
              <div className={styles.categories} role="group" aria-label="Temple category">
                {marathonCategories.map((item) => (
                  <button key={item} type="button" aria-pressed={item === category}
                    onClick={() => setCategory(item)}>
                    {item}
                  </button>
                ))}
              </div>
              {leaders.length ? (
                <ol className={styles.podium} role="list" aria-label={`${category} leaders`}>
                  {leaders.map((temple, index) => (
                    <li key={temple.rank} className={styles.podiumCard}>
                      <span className={styles.rankCoin} role="img" aria-label={`${rankLabels[index]} place medal`} />
                      <div className={styles.podiumCopy}>
                        <span className={styles.place}>{rankLabels[index]}</span>
                        <strong className={styles.templeName}>{temple.name}</strong>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className={styles.weeklyEmpty}>
                  <p>No {category.toLowerCase()} temple has reported marathon results yet.</p>
                </div>
              )}
              <p className={styles.standingsSummary}>
                <span><strong>{standings.startedCount} of {temples.length}</strong> temples have started the marathon</span>
                {reportingDate && <span>Standings as of <time>{reportingDate}</time></span>}
              </p>
            </div>
          ) : (
            <div
              className={styles.quote}
              role="region"
              aria-label="Read Śrīla Prabhupāda’s quote"
              tabIndex={0}
            >
              <div className={styles.quotePhoto}>
                <img
                  src="/home/prabhupada-reading-quote.jpg"
                  alt="Śrīla Prabhupāda reading a book at his desk"
                />
              </div>
              <div className={styles.quoteCopy}>
                <p>Books are the Basis</p>
                <figure>
                  <span className={styles.quoteMark} aria-hidden="true">
                    “
                  </span>
                  <blockquote>
                    Whoever gets a book is benefitted. If he <strong>reads the
                    book</strong> he is benefitted still more, or if he <strong>
                    gives the book</strong> to someone else for reading, both he
                    and the other person is benefitted. Even if one does not read
                    the book but <strong>simply holds</strong> if and sees it, he
                    is benefitted. If he <strong>simply gives small donation
                    </strong> towards the work of Krsna consciousness <strong>he
                    is benefitted</strong>.
                  </blockquote>
                  <figcaption>
                    <strong>Śrīla Prabhupāda</strong>
                    <span>Letter to German Disciples — Bombay, May 06, 1977</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          )}
        </div>
        <button
          type="button"
          className={`${styles.arrow} ${styles.previous}`}
          aria-label="Previous slide"
          onClick={() => go(active - 1)}
        >
          <ChevronLeft aria-hidden />
        </button>
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          aria-label="Next slide"
          onClick={() => go(active + 1)}
        >
          <ChevronRight aria-hidden />
        </button>
      </div>
      <div
        className={styles.controls}
        role="group"
        aria-label="Slide navigation"
      >
        <div className={styles.dots}>
          {titles.map((title, i) => (
            <button
              type="button"
              aria-label={title}
              aria-current={active === i ? "true" : undefined}
              key={title}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-label="Nearest participating temple"
        className={styles.dialog}
        onClose={() => {
          locationRequest.current++;
          setLocating(false);
          setContactOpen(false);
          setRestart((n) => n + 1);
        }}
      >
        {locating && <p role="status">Finding your nearest centre… Please allow location access when prompted.</p>}
        {locationError && (
          <>
            <p role="alert">{locationError}</p>
            <button type="button" className="button secondary" onClick={locate}>Try again</button>
          </>
        )}
        {contact && (
          <>
            <h2>{contact.name}</h2>
            <MarathonContact temple={contact} />
          </>
        )}
        <p><Link href="/participating-temples">View all participating centres</Link></p>
        <form method="dialog">
          <button type="submit" className="button secondary">
            Close
          </button>
        </form>
      </dialog>
    </section>
  );
}
