import React from "react";
import { motion, HTMLMotionProps } from "motion/react";
import { cn } from "../../../lib/utils";

interface PremiumCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export function PremiumCard({ children, className, hoverEffect = false, ...props }: PremiumCardProps) {
  return (
    <motion.div
      className={cn(
        "relative rounded-3xl border border-white/60 bg-white/70 backdrop-blur-2xl shadow-[0_8px_32px_rgba(30,41,59,0.04)] overflow-hidden",
        "before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/50 before:to-transparent before:pointer-events-none before:z-0",
        hoverEffect && "hover:shadow-[0_16px_48px_rgba(59,130,246,0.08)] hover:-translate-y-1 transition-all duration-500",
        className
      )}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
