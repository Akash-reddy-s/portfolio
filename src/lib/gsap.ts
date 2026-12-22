"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, MotionPathPlugin);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const FINE_POINTER = `(hover: hover) and (pointer: fine) and ${MOTION_OK}`;

export { gsap, ScrollTrigger, SplitText, useGSAP };
