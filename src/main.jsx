import { currentPath, siteUrl } from "./paths";
import React, { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { createRoot } from "react-dom/client";
import { withRURIProjectLinkFocus } from "./ProjectLinkFocus";
import { Button, Header, TextLink, ArrowLink, spring } from "./Interactions";
import { startSiteMotion } from "./siteMotion";
import postalArtwork from "../assets/contact-exchange.png";
import "lenis/dist/lenis.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-900.css";
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import LostSignal from "./LostSignal";
import "./portfolio.css";
import "./motion.css";
import "./reference-layout.css";
import DitherVeil from "./DitherVeil";
import projects from "./projects.json";
import illustration from "../assets/pratyaksh-illustrated.png";
import openSource from "../assets/open-source-review.png";

const ProjectLink = withRURIProjectLinkFocus("a");
const gallery = import.meta.glob("../assets/research/*.jpg", {
  eager: true,
  query: "?url",
  import: "default",
});
const art = (key, format = "wide") =>
  gallery["../assets/research/" + key + "-" + format + ".jpg"];
const path = currentPath();
const paper = "/documents/wireless-sensor-networks.pdf";
const resume = "/documents/pratyaksh-srivastava.pdf";
const mail = "pratyakshsrivastava23ks@gmail.com";
const nav = ["Work", "About", "Contact"];
function Rule({ children }) {
  return <div className="rule mono">{children}</div>;
}
function Footer({ showInquiry }) {
  return (
    <footer>
      <div className="wrap">
        {showInquiry && (
          <>
            <Rule>GET IN TOUCH</Rule>
            <div className="footergrid">
              <h2>
                ONE MORE
                <br />
                THING.
              </h2>
              <div>
                <i className="dash" />
                <p>
                  Have a project in mind? Tell me what you’re working on and
                  where you want to take it.
                </p>
                <Button href="/contact">Let’s collaborate</Button>
              </div>
            </div>
          </>
        )}
        <div className="footlinks">
          <span className="mono">EXPLORE</span>
          <div>
            {nav.map((s) => (
              <TextLink key={s} href={"/" + s.toLowerCase()}>
                {s}
              </TextLink>
            ))}
          </div>
        </div>
      </div>
      <div className="endmark" aria-hidden="true">
        <span>PS.</span>
        <span className="stamp">PS.</span>
      </div>
    </footer>
  );
}
function Hero() {
  return (
    <section className="hero wrap">
      <div className="herobox">
        <div className="herocopy">
          <div>
            <div className="mono intro">
              <i className="dash" />
              MACHINE LEARNING / RESEARCH
            </div>
            <h1>PS.</h1>
            <h2>
              PRATYAKSH
              <br /> SRIVASTAVA.
            </h2>
          </div>
          <div className="herobottom">
            <p>
              I study AI and machine learning at KIIT. My work spans financial
              forecasting, computer vision and wireless sensor networks.
            </p>
            <Button href="/work">VIEW WORK</Button>
          </div>
        </div>
        <div className="visual">
          <div className="register mono">[ 001 ]</div>
          <i className="upper-register" aria-hidden="true" />
          <div className="portrait">
            <i className="optical-field" aria-hidden="true" />
            <DitherVeil />
          </div>
        </div>
      </div>
    </section>
  );
}
function ProjectCard({ item, index, archive = false }) {
  return (
    <article
      className={
        "card reveal " +
        (archive
          ? index % 2
            ? "panorama"
            : "spread"
          : "featured-" + (index + 1))
      }
    >
      <ProjectLink
        className="cardimage"
        href={siteUrl("/work/" + item.slug)}
        aria-label={"View " + item.title}
      >
        <img
          loading="lazy"
          data-framer-name="Crop Advance image"
          src={art(
            item.art,
            (archive ? index % 2 === 0 : index === 1) ? "portrait" : "wide",
          )}
          alt={item.title + " project artwork"}
        />
      </ProjectLink>
      <div className="cardcopy">
        <div className="mono">
          <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
          <span>{item.category}</span>
          <span>2026</span>
        </div>
        <h3>
          <a href={siteUrl("/work/" + item.slug)}>{item.title}</a>
        </h3>
        <p>{item.summary}</p>
        <TextLink href={"/work/" + item.slug}>VIEW PROJECT</TextLink>
      </div>
    </article>
  );
}
function Research() {
  const entries = [
    ["networks", "Network lifetime · Fig. 3a", paper],
    ["energy", "Energy consumption · Fig. 6a", paper],
    ["finance", "Intraday forecasting · Features", projects[0].source],
  ];
  return (
    <section className="wrap section">
      <Rule>[ 03 ]　/　IN THE MARGINS</Rule>
      <div className="sectionhead">
        <h2>RESEARCH NOTES.</h2>
        <p>
          Figures from my co-authored paper on wireless sensor networks and
          notes from my intraday forecasting project. Select a figure to open
          its source.
        </p>
      </div>
      <div className="plates">
        {entries.map(([key, title, url], i) => (
          <a
            key={key}
            className="plate reveal"
            href={siteUrl(url)}
            target="_blank"
            rel="noreferrer"
          >
            <img loading="lazy" src={art(key, "margin")} alt={title} />
            <span className="mono">
              0{i + 1}　/　{title.toUpperCase()}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
function Home() {
  return (
    <>
      <Hero />
      <section className="wrap section" id="work">
        <Rule>[ 01 ]　/　SELECTED WORK</Rule>
        <div className="featured-layout">
          {projects.slice(0, 3).map((p, i) => (
            <ProjectCard key={p.slug} item={p} index={i} />
          ))}
        </div>
      </section>
      <section className="wrap section">
        <Rule>[ 02 ]　/　MORE PROJECTS</Rule>
        <div className="more">
          <div>
            <h2>
              MORE
              <br />
              PROJECTS.
            </h2>
            <p>Further work in machine learning and manufacturing.</p>
          </div>
          <div>
            {projects.slice(3).map((p, i) => (
              <ProjectLink
                className="projectrow"
                key={p.slug}
                href={siteUrl("/work/" + p.slug)}
              >
                <span className="mono">0{i + 4}</span>
                <span className="thumb">
                  <img
                    data-framer-name="Crop Advance image"
                    loading="lazy"
                    src={art(p.art, "portrait")}
                    alt=""
                  />
                  <i className="shutter" data-framer-name="Thumbnail shutter" />
                </span>
                <strong>{p.title}</strong>
                <span aria-hidden="true">↗</span>
                <small className="row-meta mono">{p.category}　2026</small>
                <i className="register-rule" data-framer-name="Register rule" />
              </ProjectLink>
            ))}
            <TextLink href="/work">ALL PROJECTS</TextLink>
          </div>
        </div>
      </section>
      <Research />
      <section className="wrap section">
        <Rule>[ 04 ]　/　ABOUT</Rule>
        <div className="aboutsplit reveal">
          <img
            className="illustration"
            src={illustration}
            loading="lazy"
            alt="Illustrated portrait of Pratyaksh Srivastava"
          />
          <div>
            <h2>ABOUT ME.</h2>
            <p>
              I’m Pratyaksh, a computer science student at KIIT in Bhubaneswar.
              I build predictive models and study how they behave on real data.
            </p>
            <TextLink href="/about">MORE ABOUT ME</TextLink>
          </div>
        </div>
      </section>
    </>
  );
}
const practices = [
  [
    "Forecasting",
    "Time-series models and walk-forward evaluation on intraday financial data.",
    0,
  ],
  [
    "Computer vision",
    "Visual defect classification with PyTorch, Keras and OpenCV.",
    3,
  ],
  [
    "Data pipelines",
    "Relational schemas and Python pipelines for inspection and process data.",
    2,
  ],
  [
    "Retrieval systems",
    "A manufacturing knowledge assistant grounded in documents and sensor logs.",
    4,
  ],
];
function About() {
  return (
    <>
      <section className="wrap inner">
        <Rule>[ 01 ]　/　INTRODUCTION</Rule>
        <div className="aboutsplit">
          <img
            className="illustration"
            src={illustration}
            alt="Illustrated portrait of Pratyaksh Srivastava"
          />
          <div>
            <small className="about-greeting">HELLO, I’M PRATYAKSH.</small>
            <h1>
              LEARNING
              <br />
              BY
              <br />
              BUILDING.
            </h1>
            <h3>COMPUTER SCIENCE / AI & ML.</h3>
            <p>
              I’m studying Computer Science Engineering at KIIT, specializing in
              AI and machine learning. I expect to graduate in June 2028. My
              current CGPA is 9.35/10.
            </p>
          </div>
        </div>
      </section>
      <section className="manifesto section">
        <div className="wrap sectionhead">
          <h2>
            FROM RAW DATA
            <br />
            TO PREDICTIONS.
          </h2>
          <p>
            As an AI/ML intern at JPMorgan Chase, I work with structured
            financial data and PyTorch on transaction flows and fraud detection.
          </p>
        </div>
      </section>
      <section className="wrap section">
        <Rule>[ 02 ]　/　TECHNICAL PRACTICE</Rule>
        <h2>WHAT I BUILD.</h2>
        <div className="practice-grid">
          {practices.map(([name, desc, i]) => (
            <article className="practice reveal" key={name}>
              <img src={art(projects[i].art)} alt="" loading="lazy" />
              <div>
                <h3>{name.toUpperCase()}</h3>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap section">
        <Rule>[ 03 ]　/　OPEN SOURCE</Rule>
        <div className="aboutsplit reveal">
          <img
            src={openSource}
            alt="Contributors reviewing code and a Git branch diagram"
            loading="lazy"
          />
          <div>
            <h2>
              WORKING
              <br />
              TOGETHER.
            </h2>
            <p>
              At GirlScript Summer of Code 2026, I contributed to open-source
              and AI-agent projects through issue tracking, code review and
              documentation.
            </p>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <Rule>[ 04 ]　/　SELECTED WORK</Rule>
        <ArrowLink className="explore-work" href="/work">
          EXPLORE THE WORK
        </ArrowLink>
      </section>
    </>
  );
}
function Work() {
  return (
    <section className="wrap inner">
      <Rule>[ 01 ]　/　INTRODUCTION</Rule>
      <div className="sectionhead">
        <h1>
          THE WORK
          <br />
          ARCHIVE.
        </h1>
        <p>
          Research papers and engineering projects in forecasting, network
          optimization and machine learning.
        </p>
      </div>
      <Rule>[ 02 ]　/　PROJECTS</Rule>
      <div className="archive-list">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} item={p} index={i} archive />
        ))}
      </div>
    </section>
  );
}
function Detail({ item }) {
  const next = projects[projects.indexOf(item) + 1];
  const figures =
    item.art === "networks"
      ? [
          [
            siteUrl("/figures/network-paper-page.jpg"),
            "Page three of the wireless sensor networks paper",
          ],
          [art("energy", "margin"), "TDMA energy consumption by category"],
        ]
      : [
          [
            siteUrl("/figures/") +
              item.art +
              (["finance", "vision"].includes(item.art) ? ".png" : ".jpg"),
            item.title + " supporting figure",
          ],
        ];
  return (
    <article className="inner project-detail">
      <section className="wrap detail-intro">
        <div className="detail-nav">
          <Rule>[ 01 ]　/　PROJECT</Rule>
          <TextLink href="/work" back>
            BACK TO WORK
          </TextLink>
        </div>
        <p className="mono">{item.category}　2026</p>
        <div className="sectionhead">
          <h1>{item.title}</h1>
          <p>{item.summary}</p>
        </div>
      </section>
      <section className="detail-stage" style={{ "--cover-image": `url("${art(item.art)}")` }}>
        <div className="wrap">
          <img
            className="detailart"
            src={art(item.art)}
            alt={item.title + " cover"}
          />
        </div>
      </section>
      <section className="section wrap">
        <Rule>[ 02 ]　/　OVERVIEW</Rule>
        <div className="overview">
          <div>
            <h2>THE IDEA.</h2>
            <p>{item.idea}</p>
            <a href={siteUrl(item.source)} target="_blank" rel="noreferrer">
              {item.art === "networks"
                ? "Read the paper ↗"
                : "View the repository ↗"}
            </a>
          </div>
          <div>
            <div className="mono">ROLE</div>
            <p>{item.role}</p>
            <div className="mono">SERVICES</div>
            <p>{item.tools}</p>
          </div>
        </div>
      </section>
      <section className="section wrap gallery">
        <Rule>[ 03 ]　/　GALLERY</Rule>
        <h2>A CLOSER LOOK.</h2>
        {figures.map(([src, alt]) => (
          <img className="detailart" src={src} alt={alt} key={src} />
        ))}
      </section>
      <section className="section wrap">
        <Rule>[ 04 ]　/　OUTCOME</Rule>
        <h2>OUTCOME.</h2>
        <p>{item.outcome}</p>
      </section>
      <section className="section wrap closing">
        <Rule>[ 05 ]　/　ONWARD</Rule>
        {next ? (
          <ArrowLink className="next-project" href={"/work/" + next.slug}>
            <img src={art(next.art, "portrait")} alt="" />
            <div>
              <small className="mono">NEXT PROJECT</small>
              <h3>{next.title}</h3>
            </div>
          </ArrowLink>
        ) : (
          <ArrowLink className="all-projects" href="/work">
            ALL PROJECTS
          </ArrowLink>
        )}
      </section>
    </article>
  );
}
function Contact() {
  return (
    <section className="wrap inner">
      <Rule>[ 01 ]　/　CONTACT</Rule>
      <div className="contact-lead">
        <div>
          <h1>
            AN IDEA?
            <br />
            SEND IT OVER.
          </h1>
          <p>
            Tell me what you’re working on, what you have in mind, or where
            you’d like to take it.
          </p>
        </div>
        <div className="postal">
          <span className="disc" />
          <img
            src={postalArtwork}
            alt="Illustration of hands exchanging an envelope"
          />
          <i />
          <i />
        </div>
      </div>
      <ArrowLink className="email" href={"mailto:" + mail}>
        {mail}
      </ArrowLink>
      <div className="section">
        <Rule>[ 02 ]　/　WORKING TOGETHER</Rule>
        <div className="guidance">
          <div>
            <h2>
              START WITH
              <br />A NOTE.
            </h2>
            <p>
              A short email is enough to get started. Tell me a little about
              your idea and what you need; we can work out the details together.
            </p>
          </div>
          <div className="prompts">
            {[
              [
                "YOUR PROJECT",
                "What are you making, who is it for, and what should it achieve?",
              ],
              [
                "WHAT YOU NEED",
                "Is this a forecasting problem, a vision task, or a research collaboration or an idea you’re still exploring?",
              ],
              [
                "TIMELINE & BUDGET",
                "If you have a launch date or budget range in mind, include it. An estimate is fine.",
              ],
            ].map(([title, body], i) => (
              <div className="prompt" key={title}>
                <span className="mono">[ 0{i + 1} ]</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Rule>[ 03 ]　/　ELSEWHERE</Rule>
      <div className="social-grid">
        {[
          ["GitHub", "https://github.com/Prishu-04"],
          ["LinkedIn", "https://linkedin.com/in/pratyaksh-srivastava-ai-ml"],
          ["Résumé", resume],
          ["LinkedIn post", "https://lnkd.in/p/d2CXpxTc"],
        ].map(([label, url]) => (
          <ArrowLink className="external" key={label} href={url}>
            {label}
          </ArrowLink>
        ))}
      </div>
    </section>
  );
}
function App() {
  const item = projects.find((p) => path === "/work/" + p.slug);
  useEffect(() => {
    document.title =
      (item?.title ||
        {
          "/": "AI & ML",
          "/about": "About",
          "/work": "Work",
          "/contact": "Contact",
        }[path] ||
        "Page not found") + " — Pratyaksh Srivastava";
    return startSiteMotion(
      item
        ? "detail"
        : path === "/"
          ? "home"
          : ["/contact", "/about", "/work"].includes(path)
            ? path.slice(1)
            : "lost",
    );
  }, [item]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} />
      <main
        id="main"
        className={
          item
            ? "detail-page"
            : path === "/"
              ? "home-page"
              : path.slice(1) + "-page"
        }
      >
        {path === "/" ? (
          <Home />
        ) : path === "/about" ? (
          <About />
        ) : path === "/work" ? (
          <Work />
        ) : path === "/contact" ? (
          <Contact />
        ) : item ? (
          <Detail item={item} />
        ) : (
          <LostSignal />
        )}
      </main>
      <Footer
        showInquiry={Boolean(item) || ["/", "/work", "/about"].includes(path)}
      />
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <MotionConfig transition={spring} reducedMotion="user">
    <App />
  </MotionConfig>,
);
