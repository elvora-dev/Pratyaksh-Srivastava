import React from 'react'
import { forwardRef, useCallback, useEffect, useRef, type ComponentType } from "react"
import { animate, motionValue, MotionConfig } from "framer-motion"

const styles = `
a.ruri-project-link:focus-visible {
    outline: 2px solid var(--token-t7QA4us9Y, #6B9EFF);
    outline-offset: -4px;
}
/* Keep both colors inside linked frames whose parents clip overflow. */
a.ruri-project-link:focus-visible::before {
    content: "";
    position: absolute;
    inset: 4px;
    border: 1px solid var(--token-EN7EB8i0Z, #0B1425);
    pointer-events: none;
    z-index: 21;
}

:where(.ruri-project-link) [data-framer-name="Crop Advance image"] {
    transition: opacity 140ms ease-out;
}
:where(.ruri-project-link) [data-framer-name="Thumbnail shutter"] {
    transform-origin: right center;
    transform: scaleX(.16);
    opacity: .4;
    transition: transform 520ms cubic-bezier(.22,.85,.25,1);
}
:where(.ruri-project-link) [data-framer-name="Register rule"] {
    transform-origin: left center;
    transform: scaleX(0);
    opacity: 0;
    transition: transform 420ms cubic-bezier(.22,.85,.25,1), opacity 240ms ease-out;
}
.ruri-project-link:focus-visible [data-framer-name="Thumbnail shutter"],
.ruri-project-link:active [data-framer-name="Thumbnail shutter"] {
    transform: scaleX(0);
    transition-duration: 600ms;
}
.ruri-project-link:focus-visible [data-framer-name="Register rule"],
.ruri-project-link:active [data-framer-name="Register rule"] {
    transform: scaleX(1);
    opacity: 1;
    transition-duration: 480ms, 240ms;
}
.ruri-project-link:active [data-framer-name="Crop Advance image"] {
    opacity: .90;
}
@media (hover: hover) and (pointer: fine) {
    .ruri-project-link:hover [data-framer-name="Thumbnail shutter"] { transform: scaleX(0); transition-duration: 600ms; }
    .ruri-project-link:hover [data-framer-name="Register rule"] { transform: scaleX(1); opacity: 1; transition-duration: 480ms, 240ms; }
}
@media (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce) {
    :where(.ruri-project-link) [data-framer-name="Thumbnail shutter"] { display: none; }
}
@media (prefers-reduced-motion: reduce) {
    .ruri-project-link [data-framer-name="Crop Advance image"],
    .ruri-project-link [data-framer-name="Thumbnail shutter"],
    .ruri-project-link [data-framer-name="Register rule"] { transition: none !important; }
    .ruri-project-link:hover:not(:active) [data-framer-name="Crop Advance image"] { scale: none; }
}



/* Linked artwork and archive arrows use the same spring. Next uses native arrow variants. */
.ruri-project-link :is([data-framer-name="Crop Advance image"],
    [data-framer-name="Next Project Cover"] img,
    [data-framer-name="Portrait Media"] > :is([data-framer-name="CMS Cover"],[data-framer-name="When Cover is empty"]),
    [data-framer-name="Panoramic Media"] > :is([data-framer-name="CMS Hero"],[data-framer-name="When Hero Image is empty"])) {
    scale: calc(1 + var(--ruri-project-progress, var(--ruri-next-progress, 0)) * .022);
    transform-origin: center;
}
.ruri-project-link :is([data-framer-name="Outgoing Arrow"],[data-framer-name="Incoming Arrow"]) {
    translate: calc(var(--ruri-project-progress, 0) * (100% + 6px))
        calc(var(--ruri-project-progress, 0) * (-100% - 6px));
}

@media (prefers-reduced-motion: reduce) {
    .ruri-project-link :is([data-framer-name="Outgoing Arrow"],[data-framer-name="Incoming Arrow"]) { translate: none; }
}

@media (forced-colors: active) {
    a.ruri-project-link:focus-visible { outline-color: Highlight; }
    a.ruri-project-link:focus-visible::before { border-color: Canvas; }
}
`

export function withRURIProjectLinkFocus(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<HTMLElement, any>(function ProjectLinkFocus(props, ref) {
        const className = [props.className, "ruri-project-link"].filter(Boolean).join(" ")
        const element = useRef<HTMLElement | null>(null)
        const attach = useCallback((node: HTMLElement | null) => {
            element.current = node
            if (typeof ref === "function") ref(node)
            else if (ref) ref.current = node
        }, [ref])

        useEffect(() => {
            const node = element.current
            if (!node) return
            const nextProject = !!node.querySelector('[data-framer-name="Next Project Copy"], [data-framer-name="Closing Copy"]')
            if (!nextProject && !node.querySelector('[data-framer-name="Crop Advance image"], [data-framer-name="Portrait Media"], [data-framer-name="Panoramic Media"]')) return
            const progressProperty = nextProject ? "--ruri-next-progress" : "--ruri-project-progress"
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
            const progress = motionValue(0)
            const stopUpdate = progress.on("change", value => {
                node.style.setProperty(progressProperty, String(Math.max(0, Math.min(1, value))))
            })

            let pointerInside = false
            let focused = false
            let target = 0
            let animation: ReturnType<typeof animate> | undefined

            const update = () => {
                const engaged = pointerInside || focused
                const next = !reduced.matches && engaged ? 1 : 0
                if (next === target) return
                target = next
                animation?.stop()
                if (reduced.matches) {
                    progress.set(0)
                    return
                }
                animation = animate(progress, next, { type: "spring", stiffness: 300, damping: 60, mass: 1 })
            }
            const enter = (event: PointerEvent) => {
                if (event.pointerType !== "mouse" && event.pointerType !== "pen") return
                pointerInside = true
                update()
            }
            const leave = () => { pointerInside = false; update() }
            const focusIn = () => { focused = node.matches(":focus-visible"); update() }
            const blur = () => { focused = false; update() }

            node.addEventListener("pointerenter", enter)
            node.addEventListener("pointerleave", leave)
            node.addEventListener("pointercancel", leave)
            node.addEventListener("focus", focusIn)
            node.addEventListener("blur", blur)
            reduced.addEventListener("change", update)
            return () => {
                node.removeEventListener("pointerenter", enter)
                node.removeEventListener("pointerleave", leave)
                node.removeEventListener("pointercancel", leave)
                node.removeEventListener("focus", focusIn)
                node.removeEventListener("blur", blur)
                reduced.removeEventListener("change", update)
                animation?.stop()
                stopUpdate()
                progress.destroy()
                node.style.removeProperty(progressProperty)
            }
        }, [])
        return (
            <MotionConfig reducedMotion="user">
                <style>{styles}</style>
                <Component {...props} ref={attach} className={className} />
            </MotionConfig>
        )
    })
}
