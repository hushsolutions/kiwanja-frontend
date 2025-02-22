"use client";

import React from "react";
import { useInView } from "react-intersection-observer";

interface AnimatedWrapperProps {
  children: React.ReactNode;
  animation?: "fade-up" | "fade-down" | "fade-in" | "scale" | "slide-in";
  delay?: number;
  threshold?: number;
  className?: string;
}

export function AnimatedWrapper({
  children,
  animation = "fade-up",
  delay = 0,
  threshold = 0.1,
  className = "",
}: AnimatedWrapperProps) {
  const { ref, inView } = useInView({
    threshold,
    triggerOnce: true,
  });

  return (
    <div
      ref={ref}
      className={`
        ${inView ? `animate-${animation}` : "opacity-0"}
        ${className}
      `}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

// src/components/ui/animated-list.tsx
export function AnimatedList({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  return (
    <div
      ref={ref}
      className={`stagger-animation ${className} ${
        inView ? "opacity-100" : "opacity-0"
      }`}
    >
      {children}
    </div>
  );
}
