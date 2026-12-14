import { Link, useLocation } from 'react-router-dom'
import {
  FaArrowRight,
  FaEnvelope,
  FaPhoneAlt,
} from 'react-icons/fa'
import SocialCard from '../ui/social-card.tsx'
import styles from './Footer.module.css'

export default function Footer() {
  const { pathname } = useLocation()
  const showCtaBanner = pathname === '/'

  return (
    <footer className={`${styles.footer} ${showCtaBanner ? styles.footerWithBanner : styles.footerCompact}`}>
      <div className={`container ${styles.footerInner}`}>
        {/* ── ELEVATED FLOATING WHITE / OBSIDIAN CARD (Design 2 Frame) ── */}
        <div className={styles.footerCard}>
          {/* ── OVERLAPPING ROYAL-BLUE BANNER (Home Page Only) ── */}
          {showCtaBanner && (
            <div className={styles.ctaBanner}>
              <div className={styles.ctaBannerGlow} aria-hidden="true" />
              <div className={styles.bannerContent}>
                <h3 className={styles.bannerTitle}>
                  Tell us what you&apos;re working on, what isn&apos;t working or what you&apos;d like to build. Let&apos;s explore a practical next step.
                </h3>

                <Link to="/contact" className={styles.bannerActionBtn}>
                  <span>Discuss Your Business</span>
                  <FaArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {/* ── MAIN FOOTER COLUMNS (Brand + Links + Interactive Social Card) ── */}
          <div className={styles.top}>
            {/* Col 1: VeltaZ Brand Identity */}
            <div className={styles.brandCol}>
              <Link to="/" className={styles.brandLockup}>
                <span className={styles.brandOrb}>
                  <img src="/logo/logo-only.webp?v=3" alt="VeltaZ Emblem" className={styles.brandOrbImg} width={24} height={24} loading="lazy" decoding="async" />
                </span>
                <img src="/logo/logo-text.png?v=3" alt="VeltaZ" className={styles.brandTextLogo} width={144} height={48} loading="lazy" decoding="async" />
              </Link>
              <p className={styles.brandDesc}>
                VeltaZ empowers businesses with fast web platforms, native mobile apps, and AI-driven automation built to convert.
              </p>
              <div className={styles.brandContactRow}>
                <a href="tel:+919960240648" className={styles.brandContactLink}>
                  <FaPhoneAlt size={10} aria-hidden="true" />
                  <span>+91 99602 40648</span>
                </a>
                <a href="mailto:support@veltalabs.net" className={styles.brandContactLink}>
                  <FaEnvelope size={10} aria-hidden="true" />
                  <span>support@veltalabs.net</span>
                </a>
              </div>
            </div>

            {/* Col 2: Company */}
            <div className={styles.col}>
              <span className={styles.colTitle}>Company</span>
              <Link to="/" className={styles.link}>Home</Link>
              <Link to="/careers" className={styles.link}>Careers</Link>
              <Link to="/about" className={styles.link}>About Us</Link>
              <Link to="/case-studies" className={styles.link}>Case Studies</Link>
              <Link to="/contact" className={styles.link}>Contact</Link>
            </div>

            {/* Col 3: Live Suites */}
            <div className={styles.col}>
              <span className={styles.colTitle}>Live Suites</span>
              <Link to="/kin-property" className={styles.link}>Kin Property</Link>
              <Link to="/propvia" className={styles.link}>PropVia App</Link>
              <Link to="/docket14" className={styles.link}>Docket14 Legal</Link>
            </div>

            {/* Col 4: Services */}
            <div className={`${styles.col} ${styles.servicesCol}`}>
              <span className={styles.colTitle}>Services</span>
              <div className={styles.servicesLinks}>
                <Link to="/website-development" className={styles.link}>Website Development</Link>
                <Link to="/mobile-app-development" className={styles.link}>Mobile Applications</Link>
                <Link to="/seo-blogging-google-business-profile" className={styles.link}>SEO &amp; Google Profile</Link>
                <Link to="/content" className={styles.link}>Social Media &amp; Content</Link>
                <Link to="/automation-systems" className={styles.link}>Automation Systems</Link>
                <Link to="/performance-marketing" className={styles.link}>Performance Marketing</Link>
              </div>
            </div>

            {/* Col 5: Follow Us (VeltaZ Interactive SocialCard) */}
            <div className={`${styles.col} ${styles.followCol}`}>
              <span className={styles.colTitle}>Follow Us</span>
              <div className={styles.followActions}>
                <div className={styles.socialCardWrapper}>
                  <SocialCard />
                </div>
              </div>
            </div>
          </div>

          {/* ── BOTTOM COPYRIGHT & LEGAL BAR ── */}
          <div className={styles.bottom}>
            <p className={styles.copy}>© {new Date().getFullYear()} VeltaZ. All rights reserved.</p>
            <div className={styles.legalLinks}>
              <Link to="/privacy-policy" className={styles.legalLink}>Privacy Policy</Link>
              <Link to="/terms" className={styles.legalLink}>Terms of Service</Link>
            </div>
          </div>

          {/* ── STRADDLING BRAND WORDMARK WATERMARK (Centered Between Legal Texts) ── */}
          <div className={styles.watermark} aria-hidden="true">
            <img
              src="/logo/logo-text.png?v=3"
              alt=""
              width={720}
              height={240}
              loading="lazy"
              decoding="async"
              className={styles.watermarkImg}
            />
          </div>
        </div>
      </div>
    </footer>
  )
}
