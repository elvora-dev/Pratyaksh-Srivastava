import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button, TextLink } from "./Interactions";
import base from "../assets/optical-base.svg";
import sweep from "../assets/signal-sweep.svg";
import lock from "../assets/target-lock.svg";

export default function LostSignal() {
  const reduced = useReducedMotion();
  const [phone, setPhone] = useState(
    () => matchMedia("(max-width:809px)").matches,
  );
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    const query = matchMedia("(max-width:809px)");
    const update = () => setPhone(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const acquired = phone || reduced || engaged;
  const transition =
    phone || reduced
      ? { duration: 0 }
      : { type: "spring", stiffness: 120, damping: 26, mass: 1 };
  return (
    <section
      className="wrap inner lost-signal"
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setEngaged(false);
      }}
    >
      <div className="radar" aria-hidden="true">
        <img src={base} alt="" />
        <motion.img
          src={sweep}
          alt=""
          initial={false}
          animate={{ rotate: acquired ? 0 : -72 }}
          transition={transition}
        />
        <motion.img
          src={lock}
          alt=""
          initial={false}
          animate={{ opacity: acquired ? 1 : 0 }}
          transition={transition}
        />
        <span className="radar-corners" />
        <small className="mono">
          {phone || reduced
            ? "HOME FOUND"
            : engaged
              ? "SIGNAL ACQUIRED"
              : "SEARCHING"}
        </small>
      </div>
      <div>
        <p className="mono">[ 404 ] / SIGNAL LOST</p>
        <h1>
          LOST
          <br />
          SIGNAL.
        </h1>
        <p>The page you’re looking for has moved or no longer exists.</p>
        <div className="recovery-actions">
          <Button href="/">BACK TO HOME</Button>
          <TextLink href="/work">Explore work</TextLink>
        </div>
      </div>
    </section>
  );
}
