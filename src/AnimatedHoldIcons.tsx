import { motion, useReducedMotion, type Transition, type Variants } from "motion/react";

/**
 * Animated versions of BuildingIcon and CarIcon for the Unit Holding Overview tiles.
 * Idea from Motion Brew's animated icons (motion-brew.com, lucide-animated): parts of
 * the icon move while the tile around it is hovered (`active`). Same shapes as icons.tsx.
 * Reduced motion keeps them still.
 */

type Props = { className?: string; active?: boolean };

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const SPRING: Transition = { type: "spring", stiffness: 320, damping: 14 };

/** Building lifts with a small spring; its windows light up one after another. */
export function AnimatedBuildingIcon({ className, active = false }: Props) {
  const still = !!useReducedMotion();
  const state = active && !still ? "animate" : "normal";
  const windowVariants = (i: number): Variants => ({
    normal: { opacity: 1, pathLength: 1 },
    animate: { opacity: [0.2, 1], pathLength: [0, 1], transition: { delay: 0.08 + i * 0.09, duration: 0.25 } },
  });
  return (
    <svg className={className} {...svgProps} overflow="visible">
      <motion.g animate={state} initial={false} variants={{ normal: { y: 0 }, animate: { y: -1.5 } }} transition={SPRING}>
        <path d="M13 11H17.8C18.9201 11 19.4802 11 19.908 11.218C20.2843 11.4097 20.5903 11.7157 20.782 12.092C21 12.5198 21 13.0799 21 14.2V21M13 21V6.2C13 5.0799 13 4.51984 12.782 4.09202C12.5903 3.71569 12.2843 3.40973 11.908 3.21799C11.4802 3 10.9201 3 9.8 3H6.2C5.0799 3 4.51984 3 4.09202 3.21799C3.71569 3.40973 3.40973 3.71569 3.21799 4.09202C3 4.51984 3 5.0799 3 6.2V21" />
        {["M6.5 7H9.5", "M6.5 11H9.5", "M6.5 15H9.5", "M16 15H18"].map((d, i) => (
          <motion.path key={d} d={d} animate={state} initial={false} variants={windowVariants(i)} />
        ))}
      </motion.g>
      <path d="M22 21H2" />
    </svg>
  );
}

/** Car drives forward with a little bounce while speed lines draw behind it, then settles. */
export function AnimatedCarIcon({ className, active = false }: Props) {
  const still = !!useReducedMotion();
  const state = active && !still ? "animate" : "normal";
  const line = (delay: number): Variants => ({
    normal: { opacity: 0, pathLength: 0 },
    animate: { opacity: [0, 1, 0], pathLength: [0, 1, 1], transition: { delay, duration: 0.55, ease: "easeOut" } },
  });
  return (
    <svg className={className} {...svgProps} overflow="visible">
      <motion.g
        animate={state}
        initial={false}
        variants={{
          normal: { x: 0, y: 0 },
          animate: { x: [0, 3, -0.5, 0], y: [0, -0.8, 0, 0], transition: { duration: 0.6, ease: "easeInOut" } },
        }}
      >
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9L2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <path d="M9 17h6" />
        <circle cx="17" cy="17" r="2" />
      </motion.g>
      <motion.path d="M-1 10H1.5" animate={state} initial={false} variants={line(0.05)} />
      <motion.path d="M-2 13.5H0.5" animate={state} initial={false} variants={line(0.12)} />
    </svg>
  );
}

/** Banknote slides a little side to side; its centre coin pops. */
export function AnimatedBanknoteIcon({ className, active = false }: Props) {
  const still = !!useReducedMotion();
  const state = active && !still ? "animate" : "normal";
  return (
    <svg className={className} {...svgProps} overflow="visible">
      <motion.g
        animate={state}
        initial={false}
        variants={{ normal: { x: 0 }, animate: { x: [0, 1.5, -1, 0], transition: { duration: 0.5, ease: "easeInOut" } } }}
      >
        <rect width="20" height="12" x="2" y="6" rx="2" />
        <motion.circle
          cx="12"
          cy="12"
          r="2"
          style={{ transformOrigin: "12px 12px" }}
          animate={state}
          initial={false}
          variants={{ normal: { scale: 1 }, animate: { scale: [1, 1.45, 1], transition: { duration: 0.45, delay: 0.05 } } }}
        />
        <path d="M6 12h.01" />
        <path d="M18 12h.01" />
      </motion.g>
    </svg>
  );
}

/** Warning circle gives a short shake while its "!" bounces. */
export function AnimatedAlertIcon({ className, active = false }: Props) {
  const still = !!useReducedMotion();
  const state = active && !still ? "animate" : "normal";
  return (
    <motion.svg
      className={className}
      {...svgProps}
      style={{ transformOrigin: "50% 50%" }}
      animate={state}
      initial={false}
      variants={{ normal: { rotate: 0 }, animate: { rotate: [0, -12, 10, -6, 0], transition: { duration: 0.5 } } }}
    >
      <circle cx="12" cy="12" r="10" />
      <motion.g animate={state} initial={false} variants={{ normal: { y: 0 }, animate: { y: [0, -1.5, 0], transition: { duration: 0.35, delay: 0.1 } } }}>
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </motion.g>
    </motion.svg>
  );
}

/** Check circle redraws its tick. */
export function AnimatedCheckCircleIcon({ className, active = false }: Props) {
  const still = !!useReducedMotion();
  const state = active && !still ? "animate" : "normal";
  return (
    <svg className={className} {...svgProps}>
      <path d="M21.8 10A10 10 0 1 1 17 3.34" />
      <motion.path
        d="m9 11 3 3L22 4"
        animate={state}
        initial={false}
        variants={{ normal: { pathLength: 1, opacity: 1 }, animate: { pathLength: [0, 1], opacity: [0, 1], transition: { duration: 0.45, ease: "easeOut" } } }}
      />
    </svg>
  );
}

/** Info icon wobbles; its dot bounces. */
export function AnimatedInfoIcon({ className, active = false }: Props) {
  const still = !!useReducedMotion();
  const state = active && !still ? "animate" : "normal";
  return (
    <motion.svg
      className={className}
      {...svgProps}
      style={{ transformOrigin: "50% 50%" }}
      animate={state}
      initial={false}
      variants={{ normal: { rotate: 0 }, animate: { rotate: [0, -10, 8, 0], transition: { duration: 0.45 } } }}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <motion.path d="M12 8h.01" animate={state} initial={false} variants={{ normal: { y: 0 }, animate: { y: [0, -2, 0], transition: { duration: 0.35, delay: 0.1 } } }} />
    </motion.svg>
  );
}
