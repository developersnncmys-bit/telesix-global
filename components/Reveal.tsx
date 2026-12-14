"use client";

import { motion, type Variants } from "framer-motion";
import { type ReactNode, type ElementType } from "react";

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

type RevealProps = {
  as?: ElementType;
  children: ReactNode;
  once?: boolean;
  amount?: number;
  margin?: string;
  delay?: number;
  duration?: number;
  y?: number;
  scale?: number;
  blur?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export function Reveal({
  as,
  children,
  once = true,
  amount = 0.2,
  margin = "-80px",
  delay = 0,
  duration = 1,
  y = 50,
  scale = 0.94,
  blur = 10,
  ...rest
}: RevealProps) {
  const MotionTag = motion(as ?? "div");

  return (
    <MotionTag
      {...rest}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount, margin }}
      variants={{
        hidden: {
          opacity: 0,
          y,
          scale,
          filter: `blur(${blur}px)`,
        },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          transition: {
            duration,
            delay,
            ease: EXPO_OUT,
          },
        },
      }}
    >
      {children}
    </MotionTag>
  );
}

type RevealGroupProps = {
  as?: ElementType;
  children: ReactNode;
  once?: boolean;
  amount?: number;
  margin?: string;
  stagger?: number;
  delayChildren?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export function RevealGroup({
  as,
  children,
  once = true,
  amount = 0.2,
  margin = "-80px",
  stagger = 0.12,
  delayChildren = 0,
  ...rest
}: RevealGroupProps) {
  const MotionTag = motion(as ?? "div");

  return (
    <MotionTag
      {...rest}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount, margin }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
    >
      {children}
    </MotionTag>
  );
}

type RevealItemProps = {
  as?: ElementType;
  children: ReactNode;
  y?: number;
  scale?: number;
  blur?: number;
  duration?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

export function RevealItem({
  as,
  children,
  y = 40,
  scale = 0.96,
  blur = 8,
  duration = 0.9,
  ...rest
}: RevealItemProps) {
  const MotionTag = motion(as ?? "div");

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y,
      scale,
      filter: `blur(${blur}px)`,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        duration,
        ease: EXPO_OUT,
      },
    },
  };

  return (
    <MotionTag {...rest} variants={variants}>
      {children}
    </MotionTag>
  );
}
