import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlineBolt,
  HiOutlineUserGroup,
  HiOutlineArrowPath,
  HiOutlineCalendarDays,
  HiOutlineLockClosed,
  HiOutlineFolder,
  HiOutlineDevicePhoneMobile,
  HiOutlineBuildingOffice2,
  HiOutlineCalculator,
  HiOutlineSparkles,
} from "react-icons/hi2";
import styles from "./stacking-card.module.css";

export interface StackingFeature {
  title?: string;
  desc?: string;
  text?: string;
  icon?: string;
}

export interface StackingProject {
  title: string;
  titleAccent?: string;
  themeKey?: string;
  kicker?: string;
  badge?: string;
  description: string;
  features?: (string | StackingFeature)[];
  link: string;
  url?: string;
  cta?: string;
}

export interface StackingCardProps {
  projects: StackingProject[];
  className?: string;
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
}

const themeClassMap: Record<string, string> = {
  kinflow: styles.cardKinflow,
  docket14: styles.cardDocket14,
  kin: styles.cardKin,
};

function getFeatureIcon(iconName?: string) {
  switch (iconName) {
    case "chat":
      return <HiOutlineChatBubbleLeftRight />;
    case "bolt":
      return <HiOutlineBolt />;
    case "team":
      return <HiOutlineUserGroup />;
    case "sync":
      return <HiOutlineArrowPath />;
    case "calendar":
      return <HiOutlineCalendarDays />;
    case "lock":
      return <HiOutlineLockClosed />;
    case "folder":
      return <HiOutlineFolder />;
    case "device":
      return <HiOutlineDevicePhoneMobile />;
    case "building":
      return <HiOutlineBuildingOffice2 />;
    case "calculator":
      return <HiOutlineCalculator />;
    case "sparkles":
      return <HiOutlineSparkles />;
    default:
      return <HiOutlineSparkles />;
  }
}

function renderStyledTitle(title: string, accent?: string) {
  if (accent && title.includes(accent)) {
    const parts = title.split(accent);
    return (
      <>
        {parts[0]}
        <span className={styles.titleAccent}>{accent}</span>
        {parts.slice(1).join(accent)}
      </>
    );
  }

  // Automatic split for designated showcase brands
  if (title === "PropVia") {
    return (
      <>
        Prop<span className={styles.titleAccent}>Via</span>
      </>
    );
  }
  if (title === "Docket14") {
    return (
      <>
        Docket<span className={styles.titleAccent}>14</span>
      </>
    );
  }
  if (title === "KIN Property") {
    return (
      <>
        KIN <span className={styles.titleAccent}>Property</span>
      </>
    );
  }

  return title;
}

/**
 * Clean 2D Luxury Card Image Display (Zero 3D Tilt / Zero Distortion)
 */
function CardDisplayImage({
  src,
  alt,
  priority,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  return (
    <div className={styles.imgBezel}>
      <img
        src={src}
        alt={alt}
        className={styles.cardImg}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}

export default function StackingCard({
  projects,
  className = "",
  eyebrow,
  heading,
  subtitle = "Production-ready platforms, automation engines, and custom applications engineered by VeltaZ.",
}: StackingCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const cardWrappersRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);

  const n = projects.length;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    const cards = cardsRef.current.filter(Boolean) as HTMLElement[];
    const wrappers = cardWrappersRef.current.filter(Boolean) as HTMLElement[];

    if (!container || cards.length === 0) return;

    const mm = gsap.matchMedia();

    // ── DESKTOP ONLY (> 960px, aligned with CSS @media (min-width: 961px)) ──
    // Flow:
    // 1. As user scrolls down, the eyebrow pill exits/fades upward out of view.
    // 2. Exactly when the Heading hits the top (~78px, right under navbar), the screen stops (pins)!
    // 3. At this moment: Pill is gone, Heading is at top, full card is 100% visible on screen.
    // 4. Sliding begins strictly along X-axis at exact center height:
    //    - Card 1 glides horizontally from the LEFT over Card 0.
    //    - Card 2 glides horizontally from the RIGHT over Card 1.
    //    - Card 3 rests cleanly with dedicated holding duration.
    mm.add("(min-width: 961px)", () => {
      // Clear any leftover inline transforms
      cards.forEach((card) => {
        gsap.set(card, { clearProps: "all" });
      });
      wrappers.forEach((wrapper) => {
        gsap.set(wrapper, { clearProps: "all" });
      });
      if (eyebrowRef.current) {
        gsap.set(eyebrowRef.current, { clearProps: "all" });
      }

      // Initial States
      gsap.set(cards[0], { xPercent: 0, scale: 1, opacity: 1, rotate: 0, pointerEvents: "auto" });
      if (cards[1]) {
        gsap.set(cards[1], { xPercent: -120, scale: 0.98, opacity: 0, rotate: 0, pointerEvents: "none" });
      }
      if (cards[2]) {
        gsap.set(cards[2], { xPercent: 120, scale: 0.98, opacity: 0, rotate: 0, pointerEvents: "none" });
      }

      // Pill exit scrub: as heading approaches 78px, pill smoothly exits screen
      if (eyebrowRef.current && headingRef.current) {
        gsap.to(eyebrowRef.current, {
          opacity: 0,
          y: -35,
          ease: "none",
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 220px",
            end: "top 78px",
            scrub: true,
          },
        });
      }

      const headingEl = headingRef.current;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: headingEl || container,
          pin: container,
          pinSpacing: true,
          start: "top 78px",
          end: "+=3400",
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 1. Initial deliberate pause on Card 0 (KinFlow)
      tl.to({}, { duration: 0.8 });

      // 2. Card 1 (Docket14) glides in horizontally from the EXACT LEFT
      if (cards[1]) {
        tl.to(cards[1], {
          xPercent: 0,
          scale: 1,
          opacity: 1,
          pointerEvents: "auto",
          duration: 1.6,
          ease: "power2.out",
        }, "+=0");

        if (cards[0]) {
          tl.to(cards[0], {
            scale: 0.96,
            opacity: 0.65,
            pointerEvents: "none",
            duration: 1.6,
            ease: "power2.out",
          }, "<");
        }

        // Deliberate hold pause for Card 1 so the user reads it comfortably ("wait ho ho k")
        tl.to({}, { duration: 1.3 });
      }

      // 3. Card 2 (KIN Property) glides in horizontally from the EXACT RIGHT
      if (cards[2]) {
        tl.to(cards[2], {
          xPercent: 0,
          scale: 1,
          opacity: 1,
          pointerEvents: "auto",
          duration: 1.6,
          ease: "power2.out",
        }, "+=0");

        if (cards[1]) {
          tl.to(cards[1], {
            scale: 0.96,
            opacity: 0.65,
            pointerEvents: "none",
            duration: 1.6,
            ease: "power2.out",
          }, "<");
        }

        if (cards[0]) {
          tl.to(cards[0], {
            scale: 0.92,
            opacity: 0.35,
            duration: 1.6,
            ease: "power2.out",
          }, "<");
        }

        // 4. CRITICAL: Dedicated Hold for Card 3 (KIN Property)
        // Ensures Card 3 stays 100% visible, centered, and settled before unpinning!
        tl.to({}, { duration: 1.6 });
      }
    });

    // ── MOBILE & TABLET (<= 960px): Clean Natural Flow ──
    mm.add("(max-width: 960px)", () => {
      cards.forEach((card) => {
        gsap.set(card, { clearProps: "all" });
      });
      wrappers.forEach((wrapper) => {
        gsap.set(wrapper, { clearProps: "all" });
      });
      if (eyebrowRef.current) {
        gsap.set(eyebrowRef.current, { clearProps: "all" });
      }
    });

    return () => {
      mm.revert();
    };
  }, [n, projects]);

  return (
    <div ref={containerRef} className={`${styles.container} ${className}`}>
      {/* STAGE CONTAINER */}
      <div className={styles.stage}>
        {(eyebrow || heading) && (
          <header className={styles.header}>
            {eyebrow && (
              <div ref={eyebrowRef} className={styles.eyebrowWrap}>
                <span className={styles.eyebrow}>{eyebrow}</span>
              </div>
            )}
            {heading && (
              <h2 ref={headingRef} className={styles.heading}>
                {heading}
              </h2>
            )}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </header>
        )}

        <div className={styles.deck}>
          {projects.map((project, i) => {
            const padI = i + 1 < 10 ? `0${i + 1}` : `${i + 1}`;
            const padTotal = n < 10 ? `0${n}` : `${n}`;
            const cardThemeClass =
              themeClassMap[project.themeKey || "kinflow"] ||
              styles.cardKinflow;

            return (
              <div
                key={`${project.title}-${i}`}
                ref={(el) => {
                  cardWrappersRef.current[i] = el;
                }}
                className={styles.cardWrapper}
                style={{ "--card-i": i } as React.CSSProperties}
              >
                <article
                  ref={(el) => {
                    cardsRef.current[i] = el;
                  }}
                  className={`${styles.card} ${cardThemeClass}`}
                >
                  {/* Header: Title on Left, Category Pill, Counter on Right */}
                  <div className={styles.cardHead}>
                    <div className={styles.cardTitleGroup}>
                      <h3 className={styles.cardTitle}>
                        {renderStyledTitle(project.title, project.titleAccent)}
                      </h3>
                      {project.kicker && (
                        <span className={styles.cardCategory}>
                          {project.kicker}
                        </span>
                      )}
                    </div>
                    <span className={styles.cardCounter}>
                      {padI} / {padTotal}
                    </span>
                  </div>

                  {/* Body: 2-Column Responsive Bento */}
                  <div className={styles.cardBody}>
                    <div className={styles.cardLeft}>
                      {/* Clear 1-Line Description */}
                      <p className={styles.cardDesc}>{project.description}</p>

                      {/* Attractive 2x2 Bento Micro-Cards for Key Features */}
                      {project.features && project.features.length > 0 && (
                        <div className={styles.featuresSection}>
                          <span className={styles.featuresHeading}>
                            KEY CAPABILITIES
                          </span>
                          <div className={styles.featuresGrid}>
                            {project.features.map((item, fIdx) => {
                              const isObj = typeof item === "object" && item !== null;
                              const featureObj = isObj ? (item as StackingFeature) : null;
                              const title = featureObj
                                ? featureObj.title || featureObj.text || ""
                                : (item as string);
                              const desc = featureObj?.desc;
                              const icon = featureObj?.icon;

                              return (
                                <div key={fIdx} className={styles.featureCard}>
                                  <span className={styles.featureIconBadge}>
                                    {getFeatureIcon(icon)}
                                  </span>
                                  <div className={styles.featureContent}>
                                    <span className={styles.featureTitle}>
                                      {title}
                                    </span>
                                    {desc && (
                                      <span className={styles.featureDesc}>
                                        {desc}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Bottom Action Row */}
                      <div className={styles.cardActionRow}>
                        {(project.url || project.cta) &&
                          (project.url?.startsWith("/") ? (
                            <Link to={project.url || "/"} className={styles.cardBtn}>
                              {project.cta || "Explore Project →"}
                            </Link>
                          ) : (
                            <a
                              href={project.url || "#"}
                              className={styles.cardBtn}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {project.cta || "Explore Project →"}
                            </a>
                          ))}
                        <span className={styles.liveStatusBadge}>
                          <span className={styles.statusDot} />
                          {project.badge || "LIVE SYSTEM"}
                        </span>
                      </div>
                    </div>

                    <div className={styles.cardRight}>
                      <CardDisplayImage
                        src={project.link}
                        alt={project.title}
                        priority={i === 0}
                      />
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
