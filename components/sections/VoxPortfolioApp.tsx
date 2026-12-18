"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import profileData from "@/data/profile.json";
import experienceData from "@/data/experience.json";
import projectsData from "@/data/projects.json";

function d(a: number, b: number, extra?: Record<string, string | number>): React.CSSProperties {
  return { "--a": a, "--b": b, ...extra } as React.CSSProperties;
}

function o(num: number) {
  return Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(num);
}

function getTransform(keys: number[][], p: number, mult = 1) {
  if (!keys || keys.length === 0) return "none";
  let s = keys[0];
  let t = keys[keys.length - 1];

  for (let i = 0; i < keys.length - 1; i++) {
    if (p >= keys[i][0] && p <= keys[i + 1][0]) {
      s = keys[i];
      t = keys[i + 1];
      break;
    }
  }

  if (p <= keys[0][0]) t = s = keys[0];
  if (p >= keys[keys.length - 1][0]) s = t = keys[keys.length - 1];

  const progressBetween = t[0] === s[0] ? 1 : (p - s[0]) / (t[0] - s[0]);
  const smooth = progressBetween * progressBetween * (3 - 2 * progressBetween);
  const lerp = (idx: number) => s[idx] + (t[idx] - s[idx]) * smooth;

  return `translate(${(lerp(1) * mult).toFixed(3)}%, ${(lerp(2) * mult).toFixed(3)}%) scale(${(
    1 +
    (lerp(3) - 1) * mult
  ).toFixed(4)}) rotate(${(lerp(4) * mult).toFixed(3)}deg)`;
}

function Chapter({
  len,
  n,
  title,
  world,
  children,
}: {
  len: number;
  n: string;
  title: string;
  world: "tech" | "build" | "studio" | "learn";
  children: React.ReactNode;
}) {
  return (
    <section
      className="beat"
      data-beat=""
      aria-label={`Chapter ${n}: ${title}`}
      style={{
        ["--len" as string]: len,
        ["--c" as string]: `var(--color-${world})`,
        ["--on" as string]: world === "learn" ? "var(--color-ink)" : "#fff",
      }}
    >
      <div className="stage">
        {children}
        <div className="chapter k" style={d(0.06, 0.14)}>
          <p className="chapterNo">{n}</p>
          <h2 className="chapterTitle">{title}</h2>
          <i className="chapterEdge" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

function Hl({ a, b, children }: { a: number; b: number; children: React.ReactNode }) {
  return (
    <mark className="hl k" style={d(a, b)}>
      {children}
    </mark>
  );
}

export function VoxPortfolioApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    if (!resumeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setResumeOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resumeOpen]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Enable JS progressive enhancement for Vox beats
    document.documentElement.classList.add("js");

    const beats = [...root.querySelectorAll<HTMLElement>("[data-beat]")].map((node) => ({
      node,
      p: -1,
    }));

    const cams = [...root.querySelectorAll<HTMLElement>("[data-cam]")].map((node) => ({
      node,
      beat: beats.find((b) => b.node === node.closest("[data-beat]"))!,
      keys: JSON.parse(node.dataset.cam || "[]"),
      p: -1,
      pan: node.hasAttribute("data-pan"),
    }));

    const turb = root.querySelector("feTurbulence");
    let mult = window.innerWidth < 820 ? 0.35 : 1;
    const onResize = () => {
      mult = window.innerWidth < 820 ? 0.35 : 1;
      cams.forEach((c) => (c.p = -1));
    };
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let lastBoil = -1000;
    let boilCount = 0;

    const loop = (currentTime: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (currentTime - lastTime) / 1000);
      lastTime = currentTime;
      const decay = 1 - Math.exp(-(9 * dt));
      const vh = window.innerHeight;

      for (const beat of beats) {
        const rect = beat.node.getBoundingClientRect();
        if (rect.bottom < -vh || rect.top > 2 * vh) continue;
        const totalScrollable = rect.height - vh;
        const progress = Math.min(
          1,
          Math.max(0, totalScrollable > 0 ? -rect.top / totalScrollable : 1 - rect.top / vh)
        );
        const nextP =
          beat.p < 0 || Math.abs(progress - beat.p) < 0.0004
            ? progress
            : beat.p + (progress - beat.p) * decay;

        if (nextP !== beat.p) {
          beat.p = nextP;
          beat.node.style.setProperty("--p", nextP.toFixed(4));
        }
      }

      for (const cam of cams) {
        if (!cam.beat || cam.beat.p < 0 || cam.p === cam.beat.p) continue;
        cam.p = cam.beat.p;
        cam.node.style.transform = getTransform(cam.keys, cam.p, cam.pan ? 1 : mult);
      }

      if (currentTime - lastBoil >= 81.33) {
        lastBoil = currentTime;
        if (++boilCount % 2 === 0 && turb) {
          turb.setAttribute("seed", String(boilCount % 7));
        }
        root.style.setProperty("--grain-x", `${(37 * boilCount) % 240}px`);
        root.style.setProperty("--grain-y", `${(91 * boilCount) % 240}px`);
      }
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const timelineJobs = [
    {
      years: "2026",
      company: "Creative Homme",
      note: "FEB 2026 – AUG 2026",
      role: "Trainee Software Engineer · Jamshedpur, India",
      summary:
        "Built and shipped a production AI voice ordering agent for the Bahrain market with GPT-4o function calling across 6 custom tools, real-time SSE streaming, Whisper STT, OpenAI TTS with VAD barge-in, Redis branch-lock state, and a zero-downtime migration to Anthropic Claude API.",
      stat: ["6 TOOLS", "ZERO-DOWNTIME CLAUDE MIGRATION"],
      shot: { src: "/images/projects/wiimo.svg", alt: "Wiimo Voice Agent" },
    },
    {
      years: "2025",
      company: "Orbinger India Pvt. Ltd.",
      note: "AUG 2025 – JAN 2026",
      role: "Full Stack Developer · Jamshedpur, India",
      summary:
        "Built and deployed a vendor management system for Tata Steel, automating CAPA, SOP, and SSO workflows across teams. Reduced manual handoff steps via role-based routing and integrated AI-based hazard detection from photos for automatic severity classification.",
      stat: ["TATA STEEL", "CAPA · SOP · SSO"],
      shot: { src: "/images/projects/lexai.svg", alt: "Tata Steel VMS" },
    },
    {
      years: "2024",
      company: "Seeup Tech",
      note: "JUN 2024 – SEP 2024",
      role: "Web Developer Intern · Jamshedpur, India",
      summary:
        "Developed React Native mobile applications with Firebase Authentication and real-time inventory tracking for iOS and Android. Shared navigation logic across platforms, reducing duplicate code and improving application maintainability.",
      stat: ["IOS & ANDROID", "REACT NATIVE + FIREBASE"],
      shot: { src: "/images/projects/dumbdsa.svg", alt: "Seeup Tech Platform" },
    },
    {
      years: "2023 to 2027",
      company: "R.V.S. College of Eng. & Tech.",
      note: "AUG 2023 – AUG 2027",
      role: "B.Tech – Computer Science and Engineering · Jamshedpur, Jharkhand",
      summary:
        "Software Developer with strong foundations in Data Structures & Algorithms and problem-solving, bridging core computer science fundamentals with production AI agents and full-stack systems.",
      stat: ["B.TECH CSE", "JAMSHEDPUR, JHARKHAND"],
      shot: { src: "/images/projects/shilpsetu.svg", alt: "R.V.S. College of Engineering and Technology" },
    },
  ];

  const benchmarks = [
    {
      id: "lexai-apis",
      title: "LexAI — REST APIs across 11 modular services",
      metric: "20+",
      value: 100,
      isTop: true,
      url: "#impact",
    },
    {
      id: "shilpsetu-apis",
      title: "ShilpSetu — REST APIs with JWT, OTP & RBAC",
      metric: "12+",
      value: 64,
      isTop: false,
      url: "#impact",
    },
    {
      id: "shilpsetu-pipeline",
      title: "ShilpSetu — AI image pipeline stages (BullMQ + Poof.bg)",
      metric: "10 stages",
      value: 52,
      isTop: false,
      url: "#impact",
    },
    {
      id: "wiimo-tools",
      title: "Creative Homme — Custom voice ordering tools",
      metric: "6 tools",
      value: 36,
      isTop: false,
      url: "#impact",
    },
    {
      id: "lexai-agents",
      title: "LexAI — Anthropic Claude AI agent pipelines",
      metric: "4 agents",
      value: 26,
      isTop: false,
      url: "#impact",
    },
  ];

  const projectClippings = [
    {
      name: "LexAI",
      brief:
        "AI Legal Research & Drafting Platform. 4 Anthropic Claude agent pipelines with Indian Kanoon hallucination checks, 20+ REST APIs, BullMQ queues, Razorpay, Next.js 16 & Tiptap.",
      badge: "MAR 2026",
    },
    {
      name: "ShilpSetu",
      brief:
        "AI Artisan Marketplace. 10-stage AI image pipeline (Poof.bg ~100ms, BullMQ + Redis), 12+ REST APIs, Cloudflare R2, Gemini Vision & GPT-4o, Expo/React Native offline-first app.",
      badge: "SEP 2026",
    },
    {
      name: "Wiimo Voice Agent",
      brief:
        "Production AI voice ordering agent for Bahrain with GPT-4o function calling, Whisper STT, OpenAI TTS with VAD barge-in, Redis branch-lock, and Claude API migration.",
      badge: "FEB–AUG 2026",
    },
    {
      name: "Tata Steel VMS",
      brief:
        "Enterprise vendor management system automating CAPA, SOP, and SSO workflows with role-based routing and AI-based photo hazard detection.",
      badge: "AUG 2025–JAN 2026",
    },
  ];

  const resumeSkills = [
    {
      category: "Programming Languages",
      items: ["Java", "JavaScript", "TypeScript", "Python"],
    },
    {
      category: "Frontend",
      items: ["React.js", "Next.js", "Redux", "Tailwind CSS", "React Native"],
    },
    {
      category: "Backend",
      items: ["Node.js", "Express.js", "REST APIs", "JWT Authentication", "SSE Streaming", "Zod", "Prisma"],
    },
    {
      category: "Databases & DevOps",
      items: ["MongoDB", "PostgreSQL", "Redis", "Docker", "Git", "GitHub", "GitHub Actions (CI/CD)"],
    },
    {
      category: "AI & Emerging Technologies",
      items: ["Generative AI", "AI Agents", "LLM Function Calling", "RAG", "Whisper STT", "OpenAI TTS"],
    },
  ];

  const articles = [
    { label: "CREATIVE HOMME", title: "Real-time SSE streaming, Whisper STT & OpenAI TTS with VAD barge-in", slug: "wiimo" },
    { label: "ORBINGER · TATA STEEL", title: "Role-based CAPA, SOP, and SSO routing with AI hazard detection", slug: "tata-steel" },
    { label: "LEXAI · MAR 2026", title: "4 Anthropic Claude agent pipelines with Indian Kanoon API verification", slug: "lexai" },
    { label: "SHILPSETU · SEP 2026", title: "10-stage BullMQ + Redis AI image pipeline & offline-first Expo app", slug: "shilpsetu" },
  ];

  return (
    <div ref={containerRef} className="vox">
      {/* SVG Filters for 12fps texture boil */}
      <svg className="defs" aria-hidden="true">
        <filter id="vox-boil">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={0} />
          <feDisplacementMap in="SourceGraphic" scale={4} />
        </filter>
      </svg>

      {/* =========================================================================
          BEAT 0: OPENING / TITLE CARD
          ========================================================================= */}
      <section className="beat" data-beat="" style={{ ["--len" as string]: 1.6 }}>
        <div className="stage">
          <div
            className="camera"
            data-cam={JSON.stringify([
              [0, 0, 0, 1, 0],
              [1, 0, -4, 1.18, -1.5],
            ])}
          >
            {/* Torn color strips behind cutout */}
            <div className="openStrips" aria-hidden="true">
              <i className="torn" style={d(0, 0, { "--c": "var(--color-tech)", "--r": "-3deg", "--d": ".55s" })} />
              <i className="torn" style={d(0, 0, { "--c": "var(--color-studio)", "--r": "2deg", "--d": ".7s" })} />
              <i className="torn" style={d(0, 0, { "--c": "var(--color-learn)", "--r": "-1deg", "--d": ".85s" })} />
            </div>

            {/* Left Content Card */}
            <div className="open">
              <p className="chyron" style={{ ["--d" as string]: ".1s" }}>
                Explained
              </p>

              <h1 className="openTitle">
                <span className="pop" style={{ ["--d" as string]: ".2s" }}>
                  How one engineer
                </span>{" "}
                <span className="pop" style={{ ["--d" as string]: ".35s" }}>
                  ended up running
                </span>{" "}
                <span className="pop hlOpen" style={{ ["--d" as string]: ".5s" }}>
                  three worlds
                </span>
              </h1>

              <p className="openDek pop" style={{ ["--d" as string]: ".9s" }}>
                Software Developer with strong foundations in Data Structures &amp; Algorithms. Built and shipped a production AI voice ordering agent for the Bahrain market and an enterprise vendor management system for Tata Steel.
              </p>
            </div>

            {/* Halftone Cutout Portrait Sticker */}
            <figure className="avi" aria-hidden="true">
              <img src="/vox/cutout.webp" alt="Numan Faisal" width={900} height={1010} />
              <img
                className="tape"
                src="/vox/tape-1.webp"
                alt=""
                style={{
                  ["--tw" as string]: "46%",
                  ["--tx" as string]: "28%",
                  ["--ty" as string]: "-3%",
                  ["--tr" as string]: "-8deg",
                }}
              />
            </figure>
          </div>

          <Link href="/" className="home" aria-label="Numan Faisal, home">
            Numan.
          </Link>

          <p className="cue" aria-hidden="true">
            Scroll to play ↓
          </p>

          <button type="button" onClick={() => setResumeOpen(true)} className="madeHow">
            View resume PDF →
          </button>
        </div>
      </section>

      {/* =========================================================================
          BEAT 1: CHAPTER 01 — THE NUMBERS (SHIPPED AI)
          ========================================================================= */}
      <Chapter len={4} n="01" title="The numbers" world="learn">
        <div
          className="camera"
          data-cam={JSON.stringify([
            [0.12, 0, 0, 1.25, -2],
            [0.2, 8, 14, 1.55, -1],
            [0.36, 8, 14, 1.55, -1],
            [0.46, -6, 2, 1.5, 0],
            [0.6, -6, 2, 1.5, 0],
            [0.7, 4, -12, 1.45, 1],
            [0.82, 4, -12, 1.45, 1],
            [0.92, 0, 0, 1, 0],
          ])}
        >
          <article className="doc">
            <header className="docHead">
              <span>Creative Homme · Bahrain Market</span>
              <span>FEB 2026 — AUG 2026</span>
            </header>
            <h2 className="docTitle">Production AI Voice Ordering Agent</h2>
            <p>
              Built and shipped a production AI voice ordering agent for the Bahrain market, serving live users with{" "}
              <Hl a={0.2} b={0.3}>
                GPT-4o function calling
              </Hl>{" "}
              across{" "}
              <Hl a={0.28} b={0.36}>
                6 custom tools
              </Hl>
              . Engineered real-time{" "}
              <Hl a={0.46} b={0.56}>
                SSE streaming, Whisper STT, and OpenAI TTS
              </Hl>{" "}
              with VAD barge-in for natural mid-response interruption.
            </p>
            <p>
              <Hl a={0.7} b={0.78}>
                Redis-backed multi-turn state
              </Hl>{" "}
              and branch-lock logic prevented cart conflicts across concurrent sessions, followed by a zero-downtime migration to{" "}
              <Hl a={0.74} b={0.82}>
                Anthropic Claude API
              </Hl>
              .
            </p>
            <p className="docFoot">
              Source: Numan Faisal — Trainee Software Engineer, Creative Homme (Jamshedpur, India).
            </p>
          </article>

          <div className="stamp k" style={d(0.86, 0.9)} aria-hidden="true">
            6 TOOLS<small>ZERO DOWNTIME</small>
          </div>

          <i className="circle k" style={d(0.88, 0.96)} aria-hidden="true" />
        </div>
      </Chapter>

      {/* =========================================================================
          BEAT 2: CHAPTER 02 — BUILD (HORIZONTAL TIMELINE TRACK)
          ========================================================================= */}
      <Chapter len={4.5} n="02" title="Build" world="tech">
        <div
          className="camera"
          data-cam={JSON.stringify([
            [0.1, 0, 0, 1.12, 0],
            [0.18, 0, 0, 1, 0],
          ])}
        >
          <div
            className="board"
            data-pan=""
            style={{ ["--panels" as string]: timelineJobs.length }}
            data-cam={JSON.stringify(
              timelineJobs.flatMap((_, l) => {
                const s = (-100 * l) / timelineJobs.length;
                const t = 0.15 + 0.26 * l;
                return [
                  [t, s, 0, 1, 0],
                  [t + 0.14, s, 0, 1, 0],
                ];
              })
            )}
          >
            <i className="line k" style={d(0.18, 0.9)} aria-hidden="true" />

            {timelineJobs.map((job, l) => {
              const s = 0.15 + 0.26 * l;
              return (
                <div key={job.company} className="panel">
                  <p className="year k" style={d(s, s + 0.03)}>
                    {job.years}
                  </p>

                  <figure
                    className="clip k"
                    style={d(s + 0.02, s + 0.05, { ["--r" as string]: `${l % 2 ? 2 : -2.5}deg` })}
                  >
                    <img src={job.shot.src} alt={job.shot.alt} loading="lazy" />
                    <img
                      className="tape"
                      src={`/vox/tape-${(l % 3) + 1}.webp`}
                      alt=""
                      aria-hidden="true"
                      style={{
                        ["--tw" as string]: "38%",
                        ["--tx" as string]: "31%",
                        ["--ty" as string]: "-7%",
                        ["--tr" as string]: `${l % 2 ? 6 : -5}deg`,
                      }}
                    />
                  </figure>

                  <img
                    className="pin k"
                    src="/vox/pin.webp"
                    alt=""
                    aria-hidden="true"
                    style={d(s + 0.04, s + 0.06)}
                  />

                  <div className="card k" style={d(s + 0.05, s + 0.09)}>
                    <h3>
                      {job.company}
                      {job.note && <small>{job.note}</small>}
                    </h3>
                    <p className="role">{job.role}</p>
                    <p>{job.summary}</p>
                  </div>

                  {job.stat && (
                    <p className="chyron k statChyron" style={d(s + 0.09, s + 0.12)}>
                      <b>{job.stat[0]}</b> {job.stat[1]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <a
            href="#contact"
            className="go k"
            style={d(0.9, 0.94, { "--c": "var(--color-tech)", "--on": "#fff" })}
          >
            Open Build: get in touch with Numan →
          </a>
        </div>
      </Chapter>

      {/* =========================================================================
          BEAT 3: CHAPTER 03 — BRAND / IMPACT (CHARTS & CLIPPINGS)
          ========================================================================= */}
      <Chapter len={4.5} n="03" title="Impact" world="studio">
        <div
          className="camera"
          data-cam={JSON.stringify([
            [0.12, 0, 0, 1.15, 1],
            [0.2, 0, 0, 1, 0],
            [0.45, 0, 0, 1, 0],
            [0.52, 0, 0, 1.06, -1],
            [0.9, 0, 0, 1.02, 0],
          ])}
        >
          <figure className="chart">
            <figcaption className="k" style={d(0.16, 0.2)}>
              Shipped Systems &amp; Architecture Scale
            </figcaption>
            <ol>
              {benchmarks.map((bm, l) => (
                <li
                  key={bm.id}
                  className="k"
                  style={d(0.2 + 0.035 * l, 0.3 + 0.035 * l, {
                    ["--w" as string]: bm.value / benchmarks[0].value,
                  })}
                >
                  <a href={bm.url}>{bm.title}</a>
                  <span className="bar" data-top={bm.isTop ? "" : undefined} />
                  <b>{bm.metric}</b>
                </li>
              ))}
            </ol>
            <div className="note k" style={d(0.42, 0.48)}>
              <i className="arrow" aria-hidden="true" />
              <p>20+ REST APIs across 11 modular services in LexAI</p>
            </div>
          </figure>

          <div className="clippings">
            {projectClippings.map((item, l) => (
              <article
                key={item.name}
                className="clipping k"
                style={d(0.52 + 0.07 * l, 0.56 + 0.07 * l, {
                  ["--r" as string]: `${[-4, 3, -2, 5][l % 4]}deg`,
                })}
              >
                <img
                  className="tape"
                  src={`/vox/tape-${(l % 3) + 1}.webp`}
                  alt=""
                  aria-hidden="true"
                  style={{
                    ["--tw" as string]: "44%",
                    ["--tx" as string]: "28%",
                    ["--ty" as string]: "-9%",
                    ["--tr" as string]: `${l % 2 ? 4 : -6}deg`,
                  }}
                />
                <h3>{item.name}</h3>
                <p>{item.brief}</p>
                <span className="paid">{item.badge}</span>
              </article>
            ))}
          </div>

          <a
            href="#skills"
            className="go k"
            style={d(0.86, 0.9, { "--c": "var(--color-studio)", "--on": "#fff" })}
          >
            Next: Technical Skills →
          </a>
        </div>
      </Chapter>

      {/* =========================================================================
          BEAT 4: CHAPTER 04 — TECHNICAL SKILLS (RESUME-ONLY)
          ========================================================================= */}
      <Chapter len={3.2} n="04" title="Skills" world="tech">
        <div
          id="skills"
          className="camera"
          data-cam={JSON.stringify([
            [0.12, 0, 0, 1.06, -0.8],
            [0.24, 0, 0, 1, 0],
            [0.85, 0, 0, 1, 0],
          ])}
        >
          <div className="skillsStage">
            <div className="skillsHeader">
              <p className="chyron k" style={d(0.14, 0.2)}>
                Technical Skills
              </p>
              <h2 className="skillsTitle k" style={d(0.16, 0.24)}>
                What I ship with
              </h2>
            </div>

            <div className="skillsGrid">
              {resumeSkills.map((group, idx) => (
                <article
                  key={group.category}
                  className="skillCard k"
                  style={d(0.22 + 0.08 * idx, 0.32 + 0.08 * idx, {
                    ["--r" as string]: `${[-1.6, 1.2, -1, 1.5, -1.2][idx % 5]}deg`,
                  })}
                >
                  <img
                    className="tape"
                    src={`/vox/tape-${(idx % 3) + 1}.webp`}
                    alt=""
                    aria-hidden="true"
                    style={{
                      ["--tw" as string]: "34%",
                      ["--tx" as string]: "33%",
                      ["--ty" as string]: "-11%",
                      ["--tr" as string]: `${idx % 2 ? 5 : -4}deg`,
                    }}
                  />
                  <h3 className="skillCardTitle">{group.category}</h3>
                  <div className="skillTags">
                    {group.items.map((skill) => (
                      <span key={skill} className="skillTag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <a
            href="#roots"
            className="go k"
            style={d(0.76, 0.84, { "--c": "var(--color-tech)", "--on": "#fff" })}
          >
            Next: Roots in Jamshedpur, India →
          </a>
        </div>
      </Chapter>

      {/* =========================================================================
          BEAT 5: CHAPTER 05 — ROOTS (INDIAN MAP & GEOGRAPHY)
          ========================================================================= */}
      <Chapter len={4.5} n="05" title="Roots" world="learn">
        <div
          id="roots"
          className="camera"
          data-cam={JSON.stringify([
            [0.12, 0, 0, 1, 0],
            [0.26, -8, 2, 1.55, 0],
            [0.54, -8, 2, 1.55, 0],
            [0.66, 0, 0, 1, 0],
          ])}
        >
          <div className="map">
            <img src="/vox/map.webp" alt="Map of India highlighting Jamshedpur, Jharkhand" />
            <img className="mapPin k" src="/vox/pin.webp" alt="Jamshedpur location pin" style={d(0.24, 0.3)} />
          </div>
        </div>

        <div className="callout k" style={d(0.28, 0.34)}>
          <b>JAMSHEDPUR</b>
          <p>
            Jharkhand, India — base for <Hl a={0.32} b={0.4}>Creative Homme, Orbinger &amp; Tata Steel</Hl>
          </p>
        </div>

        <div className="callout calloutTwo k" style={d(0.38, 0.44)}>
          <b>2023–27</b>
          <p>B.Tech Computer Science &amp; Engineering at R.V.S. College of Engineering and Technology</p>
        </div>

        <div className="headlines">
          <p className="chyron k" style={d(0.64, 0.68)}>
            Production Highlights
          </p>
          {articles.map((item, s) => (
            <div
              key={item.slug}
              className="headline k"
              style={d(0.68 + 0.045 * s, 0.72 + 0.045 * s, {
                ["--r" as string]: `${[-2, 1.5, -1, 2, -1.5][s % 5]}deg`,
              })}
            >
              <small>{item.label}</small>
              {item.title}
            </div>
          ))}
        </div>

        <a
          href="mailto:numanfaisal980@gmail.com"
          className="go k"
          style={d(0.9, 0.94, { "--c": "var(--color-learn)", "--on": "var(--color-ink)" })}
        >
          Contact Numan Faisal: numanfaisal980@gmail.com →
        </a>
      </Chapter>

      {/* =========================================================================
          BEAT 5: SAY HI / DOORS / CONTACT
          ========================================================================= */}
      <section className="beat" data-beat="" style={{ ["--len" as string]: 2 }}>
        <div className="stage">
          <div className="end">
            <h2 className="endTitle k" style={d(0.05, 0.2)}>
              One engineer. <Hl a={0.2} b={0.35}>Three worlds.</Hl>
            </h2>

            <nav className="doors" aria-label="The three worlds">
              {[
                {
                  href: "#build",
                  title: "Build",
                  sub: "production voice & LLM agents",
                  color: "var(--color-tech)",
                  on: "#fff",
                },
                {
                  href: "#skills",
                  title: "Skills",
                  sub: "TypeScript, Next.js, Node.js, Redis & AI Agents",
                  color: "var(--color-studio)",
                  on: "#fff",
                },
                {
                  href: "mailto:numanfaisal980@gmail.com",
                  title: "Contact",
                  sub: "7033973818 · numanfaisal980@gmail.com",
                  color: "var(--color-learn)",
                  on: "var(--color-ink)",
                },
              ].map((door, n) => (
                <a
                  key={door.title}
                  href={door.href}
                  className="door k"
                  style={d(0.3 + 0.1 * n, 0.36 + 0.1 * n, {
                    ["--c" as string]: door.color,
                    ["--on" as string]: door.on,
                    ["--r" as string]: `${[-2, 1.5, -1][n]}deg`,
                  })}
                >
                  <b>{door.title}</b>
                  <span>{door.sub} →</span>
                </a>
              ))}
            </nav>

            <p className="endFoot k" style={d(0.62, 0.7)}>
              Numan Faisal · Jamshedpur, India · Mobile: 7033973818 ·{" "}
              <a href="mailto:numanfaisal980@gmail.com">numanfaisal980@gmail.com</a>
            </p>
          </div>

          <figure className="endAvi k" style={d(0.45, 0.5)} aria-hidden="true">
            <img src="/vox/cutout.webp" alt="Numan Faisal" width={320} height={360} />
          </figure>
        </div>
      </section>

      {resumeOpen && (
        <div
          className="resumeModalBackdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Numan Faisal Resume"
          onClick={() => setResumeOpen(false)}
        >
          <div className="resumeModal" onClick={(e) => e.stopPropagation()}>
            <div className="resumeModalBar">
              <span>Numan_Faisal_Resume.pdf</span>
              <div className="resumeModalActions">
                <button
                  type="button"
                  className="resumeBtn resumeBtnPrimary"
                  onClick={() => window.print()}
                >
                  Save / Print PDF
                </button>
                <button
                  type="button"
                  className="resumeBtn"
                  onClick={() => setResumeOpen(false)}
                  aria-label="Close resume modal"
                >
                  Close ✕
                </button>
              </div>
            </div>

            <div className="resumeScroll">
              <div className="resumeSheet">
                <h1>Numan Faisal</h1>
                <p className="resumeContactLine">
                  <strong>Mobile:</strong> 7033973818 | <strong>Email:</strong>{" "}
                  <a href="mailto:numanfaisal980@gmail.com">numanfaisal980@gmail.com</a> |{" "}
                  <strong>LinkedIn</strong> | <strong>Github</strong> | <strong>Leetcode</strong>
                </p>

                <h2 className="resumeSecTitle">Professional Summary</h2>
                <p>
                  Software Developer with strong foundations in <strong>Data Structures &amp; Algorithms</strong> and
                  problem-solving. Built and shipped a <strong>production AI voice ordering agent</strong> for the
                  Bahrain market as a <strong>Trainee Software Engineer at Creative Homme</strong>, and an enterprise
                  vendor management system for <strong>Tata Steel</strong>. Experienced in{" "}
                  <strong>React.js, Node.js, LLM-based systems (GPT-4o, Claude API)</strong>, and full-stack
                  development.
                </p>

                <h2 className="resumeSecTitle">Work Experience</h2>
                <div className="resumeRowHead">
                  <strong>Trainee Software Engineer</strong>
                  <span>Feb 2026 – Aug 2026</span>
                </div>
                <div className="resumeRowSub">
                  <span>Creative Homme</span>
                  <span>Jamshedpur, India</span>
                </div>
                <ul className="resumeBullets">
                  <li>
                    Built and shipped a production <strong>AI voice ordering agent</strong> for the Bahrain market,
                    serving live users with <strong>GPT-4o function calling across 6 custom tools</strong>.
                  </li>
                  <li>
                    Engineered real-time <strong>SSE streaming, Whisper STT, and OpenAI TTS with VAD barge-in</strong>,
                    enabling natural mid-response interruption for a smoother voice experience.
                  </li>
                  <li>
                    Designed <strong>Redis-backed</strong> multi-turn conversation state and branch-lock logic,
                    preventing cart conflicts across concurrent sessions and restaurant switches.
                  </li>
                  <li>
                    Led a mid-production migration from <strong>OpenAI to Anthropic Claude API</strong>, refactoring
                    streaming, tool injection, and cart-state logic with <strong>zero user-facing downtime</strong>.
                  </li>
                </ul>

                <div className="resumeRowHead">
                  <strong>Full Stack Developer</strong>
                  <span>Aug 2025 – Jan 2026</span>
                </div>
                <div className="resumeRowSub">
                  <span>Orbinger India Pvt. Ltd.</span>
                  <span>Jamshedpur, India</span>
                </div>
                <ul className="resumeBullets">
                  <li>
                    Built and deployed a vendor management system for <strong>Tata Steel</strong>, automating CAPA,
                    SOP, and SSO workflows across teams.
                  </li>
                  <li>
                    Reduced manual handoff steps by introducing <strong>role-based routing</strong> and structured
                    responsibility assignment across operational workflows.
                  </li>
                  <li>
                    Integrated <strong>AI-based hazard detection</strong> from photos, enabling automatic severity
                    classification and faster escalation to the appropriate team member.
                  </li>
                </ul>

                <div className="resumeRowHead">
                  <strong>Web Developer Intern</strong>
                  <span>Jun 2024 – Sep 2024</span>
                </div>
                <div className="resumeRowSub">
                  <span>Seeup Tech</span>
                  <span>Jamshedpur, India</span>
                </div>
                <ul className="resumeBullets">
                  <li>
                    Developed <strong>React Native</strong> mobile applications with{" "}
                    <strong>Firebase Authentication</strong> and real-time inventory tracking for iOS and Android.
                  </li>
                  <li>
                    Shared navigation logic across platforms, reducing duplicate code and improving application
                    maintainability.
                  </li>
                </ul>

                <h2 className="resumeSecTitle">Projects</h2>
                <div className="resumeRowHead">
                  <span>
                    <strong>LexAI</strong> — AI Legal Research &amp; Drafting Platform |{" "}
                    <em>Next.js, TypeScript, Express.js, PostgreSQL, Redis</em> | Github
                  </span>
                  <span>Mar 2026</span>
                </div>
                <ul className="resumeBullets">
                  <li>
                    Architected <strong>4 AI agent pipelines</strong> for research, drafting, compliance, and case
                    analysis using <strong>Anthropic Claude</strong>, with hallucination checks against the Indian
                    Kanoon API.
                  </li>
                  <li>
                    Developed <strong>20+ REST APIs across 11 modular services</strong> using TypeScript,
                    Prisma/PostgreSQL, and Redis, enabling WhatsApp workflows, voice transcription, and automated
                    PDF/DOCX generation.
                  </li>
                  <li>
                    Implemented <strong>JWT-based authentication</strong>, Redis-backed rate limiting and tiered
                    subscription plans via Razorpay, with <strong>BullMQ</strong> background queues for async processing.
                  </li>
                  <li>
                    Built the Frontend with <strong>Next.js 16/React 19</strong>, integrating a Tiptap rich text editor
                    and Redux Toolkit.
                  </li>
                </ul>

                <div className="resumeRowHead">
                  <span>
                    <strong>ShilpSetu</strong> - AI Artisan Marketplace |{" "}
                    <em>Node.js, TypeScript, PostgreSQL, Redis, React Native</em> | GitHub | Live
                  </span>
                  <span>Sep 2026</span>
                </div>
                <ul className="resumeBullets">
                  <li>
                    Built a <strong>10-stage AI image pipeline</strong> (background removal, studio reconstruction,
                    lighting, shadow, multi-format export) with BullMQ + Redis concurrent workers, automating background
                    removal via Poof.bg (~100ms).
                  </li>
                  <li>
                    Developed <strong>12+ REST APIs</strong> using TypeScript, Prisma/PostgreSQL, and Redis, with{" "}
                    <strong>JWT</strong> and OTP-based auth, RBAC, and rate limiting, plus{" "}
                    <strong>Cloudflare R2</strong> for scalable asset storage.
                  </li>
                  <li>
                    Integrated <strong>Google Gemini Vision and OpenAI GPT-4o</strong> for product analysis, catalog
                    generation, and craft-aware style detection across pottery, handloom, and metalwork, with live
                    pricing via <strong>Tavily Search API</strong>.
                  </li>
                  <li>
                    Built the Frontend as an offline-first mobile app with{" "}
                    <strong>Expo/React Native, Zustand + AsyncStorage</strong>, multilingual{" "}
                    <strong>voice-to-catalog AI</strong>, and real-time artisan-buyer messaging.
                  </li>
                </ul>

                <h2 className="resumeSecTitle">Technical Skills</h2>
                {resumeSkills.map((group) => (
                  <p key={group.category} className="resumeSkillRow">
                    <strong>{group.category}:</strong> {group.items.join(", ")}
                  </p>
                ))}

                <h2 className="resumeSecTitle">Education</h2>
                <div className="resumeRowHead">
                  <strong>R.V.S. College of Engineering and Technology</strong>
                  <span>Jamshedpur, Jharkhand</span>
                </div>
                <div className="resumeRowSub">
                  <span>B.Tech – Computer Science and Engineering</span>
                  <span>Aug 2023 – Aug 2027</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
