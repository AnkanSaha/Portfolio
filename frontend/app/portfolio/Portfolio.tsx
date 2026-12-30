"use client";
import { useState, useEffect, useRef } from "react";
import { portfolioData } from "../data/portfolioData";
import { useInView } from "./useInView";
import styles from "./Portfolio.module.css";

interface EdgeStatItem {
  label: string;
  value: number;
  comment: string;
}

interface RepoItem {
  name: string;
  htmlUrl?: string;
  stars?: number;
  createdAt?: string;
}

interface PortfolioApiResponse {
  github?: {
    AnkanSaha?: {
      followers?: number;
      totalStars?: number;
      repos?: RepoItem[];
    } | null;
    nexoral?: {
      totalStars?: number;
      repos?: RepoItem[];
    } | null;
  };
  edgeStats?: unknown;
  npmDownloads?: {
    axiodb?: number | null;
  };
  fetchedAt?: number;
}

function Anim({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, inView } = useInView(0.08);
  return (
    <div
      ref={ref}
      className={`${className} ${inView ? styles.show : styles.hide}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const { ref, inView } = useInView(0.2);
  const prevTarget = useRef(0);

  useEffect(() => {
    if (!inView) return;
    const from = prevTarget.current;
    prevTarget.current = target;
    const dur = 900;
    const start = performance.now();
    let rafId = 0;

    function tick(now: number) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(from + (target - from) * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

function Nav({ active }: { active: string }) {
  const links = ["about", "projects", "work", "stack", "contact"];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });
  const linksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const container = linksRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLAnchorElement>(`a[data-section="${active}"]`);
    if (activeEl) {
      setPillStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        opacity: 1,
      });
    }
  }, [active]);

  return (
    <header className={`${styles.navWrap} ${scrolled ? styles.navScrolled : ""}`}>
      <nav className={styles.nav} aria-label="Primary">
        <a href="#about" className={styles.navLogo} onClick={() => setMenuOpen(false)}>
          Ankan<span className={styles.navLogoDot}>.</span>
        </a>

        <div className={styles.navLinks} ref={linksRef}>
          <span
            className={styles.navGlassPill}
            aria-hidden="true"
            style={{
              transform: `translateX(${pillStyle.left}px)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />
          {links.map((l) => (
            <a
              key={l}
              href={`#${l}`}
              data-section={l}
              className={`${styles.navLink} ${active === l ? styles.navLinkOn : ""}`}
            >
              {l}
            </a>
          ))}
        </div>

        <div className={styles.navActions}>
          <a
            href="https://resume.ankan.in"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.navResume}
          >
            Resume
          </a>
          <a href={`mailto:${portfolioData.alternateEmail}`} className={styles.navCta}>
            Get in touch
          </a>
          <button
            type="button"
            className={styles.menuBtn}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className={`${styles.menuBar} ${menuOpen ? styles.menuBarTop : ""}`} />
            <span className={`${styles.menuBar} ${menuOpen ? styles.menuBarBot : ""}`} />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className={styles.mobileMenu}>
          {links.map((l) => (
            <a
              key={l}
              href={`#${l}`}
              className={`${styles.mobileLink} ${active === l ? styles.mobileLinkOn : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {l}
            </a>
          ))}
          <div className={styles.mobileActions}>
            <a
              href="https://resume.ankan.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.navResume}
              onClick={() => setMenuOpen(false)}
            >
              Resume
            </a>
            <a
              href={`mailto:${portfolioData.alternateEmail}`}
              className={styles.navCta}
              onClick={() => setMenuOpen(false)}
            >
              Get in touch
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

const EDGE_FALLBACK: EdgeStatItem[] = [
  { label: "Users", value: 100, comment: "Registered accounts" },
  { label: "Load Balancers", value: 10, comment: "Workers deployed" },
  { label: "API Gateways", value: 14, comment: "Gateway workers" },
  { label: "Active Balancers", value: 7, comment: "Status = active" },
  { label: "AI Runs", value: 310, comment: "Agent runs completed" },
  { label: "Scripts Deployed", value: 60, comment: "Worker versions shipped" },
];

function parseEdgeStats(raw: unknown): EdgeStatItem[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.stats)) return obj.stats;
    const target =
      obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)
        ? (obj.data as Record<string, unknown>)
        : obj;
    const entries: EdgeStatItem[] = [];
    for (const [key, val] of Object.entries(target)) {
      if (typeof val === "number") {
        entries.push({ label: key, value: val, comment: key });
      } else if (val && typeof val === "object" && "value" in (val as Record<string, unknown>)) {
        const v = val as Record<string, unknown>;
        entries.push({
          label: key,
          value: Number(v.value) || 0,
          comment: String(v.label || v.description || key),
        });
      }
    }
    if (entries.length) return entries;
  }
  return EDGE_FALLBACK;
}

function EdgeStats({ stats }: { stats: EdgeStatItem[] }) {
  return (
    <div className={styles.edgeGrid}>
      {stats.map((s, i) => (
        <div key={i} className={styles.edgeCard}>
          <span className={styles.edgeComment}>{"// "}{s.comment}</span>
          <span className={styles.edgeValue}>
            <CountUp target={s.value} />
          </span>
          <span className={styles.edgeLabel}>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function Portfolio() {
  const d = portfolioData;
  const [activeSection, setActiveSection] = useState("about");
  const [edgeStats, setEdgeStats] = useState<EdgeStatItem[]>(EDGE_FALLBACK);
  const [followers, setFollowers] = useState<number>(d.github.followers);
  const [totalStars, setTotalStars] = useState<number>(d.github.stars);
  const [npmDownloads, setNpmDownloads] = useState<number | null>(null);
  const [repoStars, setRepoStars] = useState<Record<string, number>>({});
  const [repoDates, setRepoDates] = useState<Record<string, string>>({});

  useEffect(() => {
    const ids = ["about", "projects", "work", "stack", "contact"];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection(e.target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  // Single unified non-cacheable API call on every page open
  useEffect(() => {
    let cancelled = false;
    fetch("/api/portfolio", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PortfolioApiResponse | null) => {
        if (cancelled || !data) return;
        if (data.edgeStats) {
          setEdgeStats(parseEdgeStats(data.edgeStats));
        }
        const userFollowers = data.github?.AnkanSaha?.followers;
        if (typeof userFollowers === "number" && userFollowers >= 0) {
          setFollowers(userFollowers);
        }
        const userStars = data.github?.AnkanSaha?.totalStars ?? 0;
        const orgStars = data.github?.nexoral?.totalStars ?? 0;
        if (userStars + orgStars > 0) {
          setTotalStars(userStars + orgStars);
        }
        if (typeof data.npmDownloads?.axiodb === "number" && data.npmDownloads.axiodb >= 0) {
          setNpmDownloads(data.npmDownloads.axiodb);
        }
        const starsMap: Record<string, number> = {};
        const datesMap: Record<string, string> = {};
        const allRepos = [
          ...(data.github?.AnkanSaha?.repos ?? []),
          ...(data.github?.nexoral?.repos ?? []),
        ];
        for (const repo of allRepos) {
          if (repo.name) {
            const key = repo.name.toLowerCase();
            if (typeof repo.stars === "number") {
              starsMap[key] = repo.stars;
            }
            if (repo.createdAt) {
              const dt = new Date(repo.createdAt);
              if (!Number.isNaN(dt.getTime())) {
                datesMap[key] = dt.toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                });
              }
            }
          }
        }
        if (Object.keys(starsMap).length > 0) setRepoStars(starsMap);
        if (Object.keys(datesMap).length > 0) setRepoDates(datesMap);
      })
      .catch(() => {
        // Keep fallback values gracefully
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const featured = d.projects.filter((p) => p.featured);
  const others = d.projects.filter((p) => !p.featured);

  const getLiveStars = (name: string, githubUrl: string, fallback?: number) => {
    const slug = githubUrl.split("/").pop()?.toLowerCase();
    if (slug && repoStars[slug] !== undefined) return repoStars[slug];
    const byName = repoStars[name.toLowerCase()];
    if (byName !== undefined) return byName;
    return fallback;
  };

  const getLiveDate = (name: string, githubUrl: string, fallback: string) => {
    const slug = githubUrl.split("/").pop()?.toLowerCase();
    if (slug && repoDates[slug] !== undefined) return repoDates[slug];
    const byName = repoDates[name.toLowerCase()];
    if (byName !== undefined) return byName;
    return fallback;
  };

  const withLiveNpm = (text: string) =>
    npmDownloads !== null
      ? text.replace(/20K\+\s*NPM downloads per year/gi, `${npmDownloads.toLocaleString()} all-time NPM downloads`)
      : text;

  return (
    <div className={styles.pageShell}>
      <Nav active={activeSection} />

      {/* ═══ HERO ═══ */}
      <section id="about" className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroGrid}>
            <div className={styles.heroLeft}>
              <div className={styles.heroBadge}>
                <span className={styles.heroDot} />
                {d.currentCompany}
              </div>
              <h1 className={styles.heroName}>
                {d.name.split("").map((c, i) => (
                  <span
                    key={i}
                    className={styles.heroChar}
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    {c === " " ? "\u00A0" : c}
                  </span>
                ))}
              </h1>
              <p className={styles.heroTitle}>{d.title}</p>
              <p className={styles.heroSummary}>{withLiveNpm(d.summary)}</p>
              <div className={styles.heroActions}>
                <a href="#projects" className={styles.btnPrimary}>
                  View projects
                </a>
                <a
                  href="https://resume.ankan.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnSecondary}
                >
                  View resume <span className={styles.arrow}>→</span>
                </a>
              </div>
            </div>

            <div className={styles.heroRight}>
              <div className={styles.heroStats}>
                <div className={styles.hStat}>
                  <span className={styles.hStatNum}>
                    <CountUp target={followers} />
                  </span>
                  <span className={styles.hStatLabel}>GitHub Followers</span>
                </div>
                <div className={styles.hStat}>
                  <span className={styles.hStatNum}>
                    <CountUp target={totalStars} />
                  </span>
                  <span className={styles.hStatLabel}>Total Stars</span>
                </div>
                <div className={styles.hStat}>
                  <span className={styles.hStatNum}>
                    {npmDownloads !== null ? <CountUp target={npmDownloads} /> : "—"}
                  </span>
                  <span className={styles.hStatLabel}>AxioDB NPM Downloads (All-Time)</span>
                </div>
                <div className={styles.hStat}>
                  <span className={styles.hStatNum}>
                    <CountUp target={featured.length} />
                  </span>
                  <span className={styles.hStatLabel}>Open Source Projects</span>
                </div>
              </div>
              <div className={styles.githubBadges}>
                {d.github.achievements.map((a) => (
                  <span key={a} className={styles.ghBadge}>
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ PROJECTS — 2-column: left=projects, right=sidebar ═══ */}
      <section id="projects" className={styles.section}>
        <div className={styles.container}>
          <Anim>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>01</span>
              <h2 className={styles.sectionTitle}>Open Source Projects</h2>
              <p className={styles.sectionSub}>
                Infrastructure tools I build and maintain under{" "}
                <a
                  href="https://github.com/nexoral"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.inlineLink}
                >
                  Nexoral
                </a>
                .
              </p>
            </div>
          </Anim>

          <div className={styles.projectGrid}>
            <div className={styles.projectList}>
              {featured.map((p, i) => (
                <Anim key={p.name} delay={i * 70}>
                  <article className={styles.projectCard}>
                    <div className={styles.projectHead}>
                      <div>
                        <h3 className={styles.projectName}>{p.name}</h3>
                        <p className={styles.projectTagline}>{p.tagline}</p>
                      </div>
                      <div className={styles.projectMeta}>
                        {getLiveStars(p.name, p.github, p.stars) !== undefined && (
                          <span className={styles.projectStars}>
                            ★ {getLiveStars(p.name, p.github, p.stars)}
                          </span>
                        )}
                        <span className={styles.projectPeriod}>
                          {getLiveDate(p.name, p.github, p.period)}
                        </span>
                      </div>
                    </div>
                    <p className={styles.projectDesc}>
                      {npmDownloads !== null
                        ? p.description.replace(/20K\+\s*NPM downloads per year/gi, `${npmDownloads.toLocaleString()} all-time NPM downloads`)
                        : p.description}
                    </p>
                    <div className={styles.projectBullets}>
                      {p.bullets.map((b, j) => (
                        <p key={j} className={styles.pBullet}>
                          {npmDownloads !== null
                            ? b.replace(/20K\+\s*NPM downloads per year/gi, `${npmDownloads.toLocaleString()} all-time NPM downloads`)
                            : b}
                        </p>
                      ))}
                    </div>
                    <div className={styles.tagRow}>
                      {p.technologies.map((t) => (
                        <span key={t} className={styles.tag}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className={styles.projectLinks}>
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.pLink}
                      >
                        GitHub <span className={styles.arrow}>→</span>
                      </a>
                      {p.live && (
                        <a
                          href={p.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.pLink}
                        >
                          Live <span className={styles.arrow}>→</span>
                        </a>
                      )}
                      {p.npm && (
                        <a
                          href={p.npm}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.pLink}
                        >
                          NPM <span className={styles.arrow}>→</span>
                        </a>
                      )}
                      {p.docs && (
                        <a
                          href={p.docs}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.pLink}
                        >
                          Docs <span className={styles.arrow}>→</span>
                        </a>
                      )}
                    </div>
                  </article>
                </Anim>
              ))}
            </div>

            <div className={styles.projectSidebar}>
              <Anim delay={90}>
                <div className={styles.edgeSection}>
                  <div className={styles.edgeHeader}>
                    <h3 className={styles.edgeTitle}>EdgeBalancer — Live Stats</h3>
                    <a
                      href="https://edge.nexoral.in/stats"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.edgeLink}
                    >
                      View live →
                    </a>
                  </div>
                  <EdgeStats stats={edgeStats} />
                </div>
              </Anim>

              <Anim delay={140}>
                <div className={styles.othersWrap}>
                  <h3 className={styles.othersTitle}>Also built</h3>
                  <div className={styles.othersList}>
                    {others.map((p) => (
                      <a
                        key={p.name}
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.otherCard}
                      >
                        <div className={styles.otherHead}>
                          <span className={styles.otherName}>{p.name}</span>
                          {getLiveStars(p.name, p.github, p.stars) !== undefined && (
                            <span className={styles.otherStars}>
                              ★ {getLiveStars(p.name, p.github, p.stars)}
                            </span>
                          )}
                        </div>
                        <p className={styles.otherDesc}>{p.tagline}</p>
                      </a>
                    ))}
                  </div>
                </div>
              </Anim>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ WORK — Grid of cards ═══ */}
      <section id="work" className={styles.sectionAlt}>
        <div className={styles.container}>
          <Anim>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>02</span>
              <h2 className={styles.sectionTitle}>Experience</h2>
            </div>
          </Anim>
          <div className={styles.workGrid}>
            {d.experience.map((exp, i) => (
              <Anim key={i} delay={i * 70}>
                <div className={styles.workCard}>
                  <div className={styles.workTop}>
                    <span className={styles.workPeriod}>{exp.period}</span>
                    <span className={styles.workLoc}>{exp.location}</span>
                  </div>
                  <h3 className={styles.workTitle}>{exp.title}</h3>
                  <p className={styles.workCompany}>
                    {exp.companyUrl ? (
                      <a href={exp.companyUrl} target="_blank" rel="noopener noreferrer">
                        {exp.company}
                      </a>
                    ) : (
                      exp.company
                    )}
                  </p>
                  {exp.companyDesc && <p className={styles.workDesc}>{exp.companyDesc}</p>}
                  <div className={styles.workBullets}>
                    {exp.bullets.map((b, j) => (
                      <p key={j} className={styles.wBullet}>
                        {b}
                      </p>
                    ))}
                  </div>
                  <div className={styles.tagRow}>
                    {exp.technologies.map((t) => (
                      <span key={t} className={styles.tag}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Anim>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ STACK ═══ */}
      <section id="stack" className={styles.section}>
        <div className={styles.container}>
          <Anim>
            <div className={styles.sectionHead}>
              <span className={styles.sectionNum}>03</span>
              <h2 className={styles.sectionTitle}>Technical Skills</h2>
            </div>
          </Anim>
          <div className={styles.stackGrid}>
            {d.skillCategories.map((cat, i) => (
              <Anim key={cat.name} delay={i * 50}>
                <div className={styles.stackCard}>
                  <h3 className={styles.stackCat}>{cat.name}</h3>
                  <div className={styles.stackSkills}>
                    {cat.skills.map((s) => (
                      <span key={s} className={styles.stackSkill}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </Anim>
            ))}
          </div>
          <Anim delay={160}>
            <div className={styles.achieveGrid}>
              {d.achievements.map((a, i) => (
                <div key={i} className={styles.achieveItem}>
                  <span className={styles.achieveNum}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{withLiveNpm(a)}</span>
                </div>
              ))}
            </div>
          </Anim>
        </div>
      </section>

      {/* ═══ CONTACT — 2-column ═══ */}
      <section id="contact" className={styles.sectionAlt}>
        <div className={styles.container}>
          <div className={styles.contactGrid}>
            <Anim>
              <div className={styles.contactLeft}>
                <span className={styles.sectionNum}>04</span>
                <h2 className={styles.contactTitle}>Let&apos;s talk</h2>
                <p className={styles.contactSub}>
                  I&apos;m currently open to Backend / SDE roles. Whether you have an
                  opportunity or want to discuss open source, my inbox is always open.
                </p>
                <a href={`mailto:${d.alternateEmail}`} className={styles.contactEmail}>
                  {d.alternateEmail}
                </a>
              </div>
            </Anim>
            <Anim delay={90}>
              <div className={styles.contactRight}>
                <div className={styles.contactInfo}>
                  <div className={styles.contactRow}>
                    <span className={styles.contactLabel}>Location</span>
                    <span className={styles.contactValue}>{d.location}</span>
                  </div>
                  <div className={styles.contactRow}>
                    <span className={styles.contactLabel}>Education</span>
                    <span className={styles.contactValue}>
                      {d.education.degree} — {d.education.university}
                    </span>
                  </div>
                  <div className={styles.contactRow}>
                    <span className={styles.contactLabel}>Languages</span>
                    <span className={styles.contactValue}>{d.languages.join(", ")}</span>
                  </div>
                </div>
                <div className={styles.socialRow}>
                  {Object.entries(d.social).map(([key, url]) => (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.socialLink}
                    >
                      {key}
                    </a>
                  ))}
                </div>
              </div>
            </Anim>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>Designed &amp; built by {d.name}</span>
        <span>
          {d.name} © {new Date().getFullYear()}
        </span>
      </footer>
    </div>
  );
}