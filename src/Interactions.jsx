import { siteUrl } from "./paths";
import React, { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";

export const spring = { type: "spring", stiffness: 300, damping: 60, mass: 1 };
const slide = { rest: { x: "100%" }, hover: { x: "0%" }, pressed: { x: "0%" } };
const arrow = {
  rest: { x: 0, y: 0 },
  hover: { x: 4, y: -4 },
  pressed: { x: 4, y: -4, scale: 0.98 },
};

function WipeLink({ href, children, tile, active, className = "" }) {
  const reduced = useReducedMotion();
  return (
    <MotionConfig transition={reduced ? { duration: 0 } : spring}>
      <motion.a
        href={siteUrl(href)}
        aria-current={active}
        className={"wipe-link " + className}
        initial="rest"
        animate="rest"
        whileHover="hover"
        whileFocus="hover"
        whileTap="pressed"
        variants={{
          rest: { opacity: 1 },
          hover: { opacity: 1 },
          pressed: { opacity: 0.94 },
        }}
      >
        <div className="wipe-label">
          {children}
          <motion.div
            aria-hidden="true"
            className="wipe-sheet"
            variants={slide}
          >
            <motion.div
              className="wipe-copy"
              variants={{
                rest: { x: "-100%" },
                hover: { x: 0 },
                pressed: { x: 0 },
              }}
            >
              {children}
            </motion.div>
          </motion.div>
        </div>
        {tile && (
          <b className="arrow-tile" aria-hidden="true">
            <motion.i variants={arrow}>↗</motion.i>
          </b>
        )}
      </motion.a>
    </MotionConfig>
  );
}

export function Button({ href, children }) {
  return (
    <WipeLink href={href} tile className="button">
      {children}
    </WipeLink>
  );
}

const pages = ["Work", "About", "Contact"];
export function Header({ path }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null),
    toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const closeOutside = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false);
    };
    const wide = matchMedia("(min-width:810px)");
    const resize = () => {
      if (wide.matches) setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    wide.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      wide.removeEventListener("change", resize);
    };
  }, [open]);
  const current = (s) =>
    path === "/" + s.toLowerCase()
      ? "page"
      : s === "Work" && path.startsWith("/work/")
        ? "location"
        : undefined;
  return (
    <header ref={root} className="sitehead">
      <div className="wrap">
        <div className="navrow">
          <a className="logo" href={siteUrl("/")} aria-label="Pratyaksh Srivastava home">
            PS.
          </a>
          <nav className="desktopnav" aria-label="Main navigation">
            {pages.map((s, i) => (
              <WipeLink
                key={s}
                href={"/" + s.toLowerCase()}
                active={current(s)}
                className="folio-link"
              >
                <small>
                  0{i + 1}　/ <em>{i === 1 ? "→" : "↗"}</em>
                </small>
                {s}
              </WipeLink>
            ))}
          </nav>
          <button
            ref={toggle}
            className="menubtn mono"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? "CLOSE" : "MENU / 03"}{" "}
            <b aria-hidden="true">{open ? "×" : "+"}</b>
          </button>
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            aria-hidden={!open}
            inert={!open}
            className="drawer"
          >
            <small>[ MENU ]　/　CONTENT INDEX</small>
            {pages.map((s, i) => (
              <a key={s} href={siteUrl("/" + s.toLowerCase())} aria-current={current(s)}>
                <small>0{i + 1}</small>
                {s}
                <em>↗</em>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

export function TextLink({ href, children, back = false, className = "" }) {
  const reduced = useReducedMotion();
  const direction = (
    <motion.i aria-hidden="true" className="direction" variants={arrow}>
      {back ? "←" : "↗"}
    </motion.i>
  );
  return (
    <motion.a
      href={siteUrl(href)}
      className={"textlink " + className}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap="pressed"
      transition={reduced ? { duration: 0 } : spring}
    >
      {back && direction}
      <span>{children}</span>
      {!back && direction}
    </motion.a>
  );
}

export function ArrowLink({ href, children, className = "" }) {
  const reduced = useReducedMotion();
  return (
    <motion.a
      href={siteUrl(href)}
      className={"arrow-link " + className}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      whileTap="hover"
      transition={reduced ? { duration: 0 } : spring}
    >
      <span className="arrow-label">{children}</span>
      <span className="arrow-window" aria-hidden="true">
        <motion.i
          className="signal-tile"
          variants={{ rest: { y: "100%" }, hover: { y: 0 } }}
        />
        <motion.i
          variants={{ rest: { x: 0, y: 0 }, hover: { x: "100%", y: "-100%" } }}
        >
          ↗
        </motion.i>
        <motion.i
          variants={{ rest: { x: "-100%", y: "100%" }, hover: { x: 0, y: 0 } }}
        >
          ↗
        </motion.i>
      </span>
    </motion.a>
  );
}
