import { ReactNode } from "react";
import { motion } from "framer-motion";

export const STAGGER_DELAY = 0.05;

export const springTransition = {
  type: "spring",
  stiffness: 300,
  damping: 25,
};

export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: STAGGER_DELAY,
    },
  },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: STAGGER_DELAY,
    },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: springTransition },
  show: { opacity: 1, y: 0, scale: 1, transition: springTransition },
};

export const hoverEffect = {
  scale: 1.02,
  x: -2,
  y: -4,
  transition: { type: "spring", stiffness: 400, damping: 20 },
};

export function PuzzleContainer({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PuzzlePieceItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={hoverEffect}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PuzzleHeader({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springTransition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
