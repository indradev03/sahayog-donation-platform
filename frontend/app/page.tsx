"use client";

import Image from "next/image";
import {
  Heart,
  Gift,
  Eye,
  Award,
  ShieldCheck,
  Handshake,
  Truck,
} from "lucide-react";

import ButtonLink from "./components/ui/ButtonLink";
import landingPage from "@/app/assets/landingpage.png";
import community from "@/app/assets/community.png";
import foodonly from "@/app/assets/foodonly.png";
import clothesonly from "@/app/assets/clothesonly.png";
import essentials from "@/app/assets/essentials.png";

import { ArrowUpRight } from "lucide-react";

import { motion, useScroll, useTransform, useSpring } from "framer-motion";

import { useRef } from "react";
import { useLanguage } from "./contexts/LanguageContext";

function Trail({
  progress,
  color = "#10b981",
}: {
  progress: any;
  color?: string;
}) {
  return (
    <svg
      className="absolute left-[27px] top-2 h-full w-8"
      viewBox="0 0 32 600"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        d="M16 0 C 4 60, 28 120, 16 190 C 4 260, 28 320, 16 390 C 6 450, 26 510, 16 580"
        stroke="#E5E7EB"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <motion.path
        d="M16 0 C 4 60, 28 120, 16 190 C 4 260, 28 320, 16 390 C 6 450, 26 510, 16 580"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        style={{ pathLength: progress }}
      />
    </svg>
  );
}

export default function LandingPage() {
  const { t } = useLanguage();
  const { scrollY } = useScroll();

  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);

  const howRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: howProgress } = useScroll({
    target: howRef,
    offset: ["start 75%", "end 55%"],
  });
  const howPath = useSpring(howProgress, {
    stiffness: 60,
    damping: 20,
    mass: 0.4,
  });
  const howDot1 = useTransform(howProgress, [0, 0.06], [0, 1]);
  const howDot2 = useTransform(howProgress, [0.42, 0.5], [0, 1]);
  const howDot3 = useTransform(howProgress, [0.86, 0.94], [0, 1]);

  const donorSteps = [
    {
      icon: Gift,
      title: t("donor.step1.title"),
      copy: t("donor.step1.description"),
    },
    {
      icon: ShieldCheck,
      title: t("donor.step2.title"),
      copy: t("donor.step2.description"),
    },
    {
      icon: Award,
      title: t("donor.step3.title"),
      copy: t("donor.step3.description"),
    },
  ];

  const ngoSteps = [
    {
      icon: Eye,
      title: t("ngo.step1.title"),
      copy: t("ngo.step1.description"),
    },
    {
      icon: Handshake,
      title: t("ngo.step2.title"),
      copy: t("ngo.step2.description"),
    },
    {
      icon: Truck,
      title: t("ngo.step3.title"),
      copy: t("ngo.step3.description"),
    },
  ];

  return (
    <div className="w-full overflow-hidden scroll-smooth">
      {/* ============ 1. HERO ============ */}
      <section
        id="home"
        className="scroll-mt-24 relative isolate flex min-h-[680px] items-center overflow-hidden bg-[#1B1F2B]"
      >
        <div className="absolute inset-0">
          <Image
            src={landingPage}
            alt="Community donation"
            fill
            priority
            className="object-cover object-center opacity-70"
          />
        </div>
        {/* A single scrim, not layered gradients + glow blobs */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1B1F2B] via-[#1B1F2B]/85 to-[#1B1F2B]/40" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-sm bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent"
            >
              {t("hero.tagline")}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="font-display mt-6 text-[40px] font-bold leading-[1.08] text-[#F6F3EB] sm:text-5xl lg:text-6xl"
            >
              {t("hero.title")}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-6 max-w-lg text-[16px] leading-7 text-[#C9C2B2]"
            >
              {t("hero.description")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="mt-9"
            >
              <a
                href="/register/role_selection"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-green-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                {t("hero.cta")}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="mt-8 text-[13px] text-[#C9C2B2]/80"
            >
              {t("hero.trust")}
            </motion.p>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20">
          <svg
            className="block h-28 w-full sm:h-32 md:h-40 lg:h-44"
            viewBox="0 0 1340 120"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="waveGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#059669" />
                <stop offset="100%" stopColor="#22C55E" />
              </linearGradient>
            </defs>

            <path
              d="M0 110 C220 55 430 35 650 75 C850 110 1030 125 1200 80 C1300 55 1375 45 1440 55 L1440 180 L0 180 Z"
              fill="url(#waveGradient)"
            />
          </svg>
        </div>
      </section>

      {/* 2. About Section */}
      <section
        id="about"
        className="scroll-mt-24 relative w-full overflow-hidden py-24 md:py-12 bg-[#fcfcfc]"
      >
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          {/* Top label */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center  gap-4"
          >
            <span className="text-[15px] font-extrabold uppercase tracking-[0.28em] text-emerald-600">
              {t("about.label")}
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-400" />
          </motion.div>

          {/* Main editorial area */}
          <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            {/* LEFT — Text */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="relative z-10"
            >
              {/* Small number */}
              <div className="mb-7 flex items-center gap-3">
                <span className="font-mono text-xs text-emerald-600">01</span>
                <span className="h-px w-8 bg-gray-300" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                  {t("about.subtitle")}
                </span>
              </div>

              {/* Heading */}
              <h2 className="max-w-xl text-5xl font-black leading-[0.98] tracking-[-0.045em] text-gray-950 sm:text-6xl lg:text-[68px]">
                {t("about.titleStart")}
                <br />
                <span className="bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                  {t("about.titleHighlight")}
                </span>
              </h2>

              {/* Description */}
              <p className="mt-8 max-w-lg text-base leading-7 text-gray-600 sm:text-lg">
                {t("about.description")}
              </p>

              {/* Small statement */}
              <div className="mt-10 flex max-w-md items-start gap-4 border-l-2 border-emerald-500 pl-5">
                <p className="text-sm font-medium leading-6 text-gray-700">
                  {t("about.statement")}
                </p>
              </div>
            </motion.div>

            {/* RIGHT — Image */}
            <motion.div
              initial={{ opacity: 0, x: 50, scale: 0.97 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{
                duration: 1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              {/* Image frame */}
              <div className="group relative overflow-hidden rounded-[28px]">
                <motion.img
                  initial={{ scale: 1.08 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 1.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  src={community.src}
                  alt="Community donation through Sahayog"
                  className="h-[420px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] sm:h-[500px] lg:h-[560px]"
                />

                {/* Soft image overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

                {/* Image label */}
                <div className="absolute left-6 top-6">
                  <div className="rounded-full border border-white/30 bg-white/15 px-4 py-2 backdrop-blur-md">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                      {t("about.imageLabel")}
                    </span>
                  </div>
                </div>

                {/* Bottom image caption */}
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                      {t("about.fromSurplus")}
                    </p>

                    <p className="mt-1 text-xl font-bold text-white">
                      {t("about.toSomeone")}
                    </p>
                  </div>

                  <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-md sm:flex">
                    <ArrowUpRight
                      size={18}
                      className="text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Decorative line */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 1 }}
                className="absolute -right-8 top-10 hidden h-px w-24 origin-left bg-emerald-400 lg:block"
              />
            </motion.div>
          </div>

          {/* ------------------------------------------------ */}
          {/* Vision / Mission / Impact */}
          {/* ------------------------------------------------ */}

          <div className="mt-22 border-t border-gray-200">
            <div className="grid md:grid-cols-3">
              {/* Vision */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="border-b border-gray-200 py-10 md:border-b-0 md:border-r md:pr-10"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-xs text-emerald-600">02</span>

                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                  {t("vision.label")}
                </p>

                <h3 className="text-2xl font-bold tracking-tight text-gray-950">
                  {t("vision.title")}
                </h3>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  {t("vision.description")}
                </p>
              </motion.div>

              {/* Values */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="border-b border-gray-200 py-10 md:border-b-0 md:border-r md:px-10"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-xs text-emerald-600">03</span>

                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                  {t("values.label")}
                </p>

                <h3 className="text-2xl font-bold tracking-tight text-gray-950">
                  {t("values.title")}
                </h3>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  {t("values.description")}
                </p>
              </motion.div>

              {/* Impact */}
              <motion.div
                className="py-10 md:pl-10"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-xs text-emerald-600">04</span>

                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400">
                  {t("impact.label")}
                </p>

                <h3 className="text-2xl font-bold tracking-tight text-gray-950">
                  {t("impact.title")}
                </h3>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  {t("impact.description")}
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission Section */}

      <section className="relative max-w-7xl mx-auto px-6 lg:px-10 mt-14 md:mt-4 overflow-hidden ">
        {/* Background glow */}

        <div className="relative grid lg:grid-cols-2 gap-16 lg:gap-24 items-center ">
          {/* ========================================================= */}
          {/* LEFT SIDE — MISSION TEXT */}
          {/* ========================================================= */}

          <div className="relative lg:pr-8">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center  gap-3"
            >
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-emerald-400" />
              <span className="text-[20px] font-extrabold uppercase tracking-[0.28em] text-emerald-600">
                {t("mission.label")}
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-400" />
            </motion.div>

            {/* Heading */}
            <h2 className="text-4xl mt-8 sm:text-5xl lg:text-[2.4rem] font-black tracking-[-0.04em] text-gray-950 leading-[1.05]">
              {t("mission.titleStart")}
              <span className="block mt-2 bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                {t("mission.titleHighlight")}
              </span>
            </h2>

            {/* Description */}
            <p className="mt-7 text-base sm:text-lg text-gray-600 leading-8 font-medium max-w-xl">
              {t("mission.description")}
            </p>

            {/* Bottom statement */}
            <div className="mt-9 flex items-center gap-4">
              <div className="flex -space-x-2 shrink-0">
                <div className="w-9 h-9 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center">
                  <span className="text-emerald-600 text-xs"></span>
                </div>

                <div className="w-9 h-9 rounded-full bg-green-100 border-2 border-white flex items-center justify-center">
                  <span className="text-green-600 text-xs"></span>
                </div>

                <div className="w-9 h-9 rounded-full bg-lime-100 border-2 border-white flex items-center justify-center">
                  <span className="text-lime-600 text-xs"></span>
                </div>
              </div>

              <p className="text-xs sm:text-sm font-semibold text-gray-500 leading-relaxed">
                {t("mission.connection")}
              </p>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT SIDE — DIAGONAL IMPACT PATH */}
          {/* ========================================================= */}

          <div className="relative mt-15 min-h-[500px] lg:min-h-[560px] flex items-center">
            {/* Decorative diagonal line */}
            <div
              className="
          absolute
          left-[35px]
          top-[70px]
          bottom-[70px]
          w-px
          bg-gradient-to-b
          from-emerald-100
          via-emerald-400
          to-emerald-100
          rotate-[25deg]
          origin-center
          opacity-70
        "
            />

            {/* Moving glow along path */}
            <div
              className="
          absolute
          left-[35px]
          top-[90px]
          w-1.5
          h-16
          rounded-full
          bg-gradient-to-b
          from-transparent
          via-emerald-500
          to-transparent
          blur-[1px]
          animate-pulse
          rotate-[25deg]
        "
            />

            {/* ================= 01 ================= */}

            <div
              className="
          absolute
          top-4
          left-0
          w-full
          flex
          items-center
          gap-5
          group
          transition-all
          duration-500
        "
            >
              {/* Number */}
              <div
                className="
            relative
            shrink-0
            w-[70px]
            h-[70px]
            rounded-full
            bg-white
            border
            border-emerald-200
            flex
            items-center
            justify-center
            shadow-lg
            shadow-emerald-900/5
            group-hover:border-emerald-500
            group-hover:shadow-emerald-500/20
            transition-all
            duration-500
          "
              >
                {/* Glow */}
                <div className="absolute inset-2 rounded-full bg-emerald-50 group-hover:bg-emerald-100 transition-colors duration-500" />

                <span className="relative text-sm font-black tracking-widest text-emerald-600">
                  01
                </span>
              </div>

              {/* Content */}
              <div className="pt-1">
                <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-emerald-500 mb-1">
                  {t("mission.step1.label")}
                </p>

                <h3 className="text-lg sm:text-xl font-black text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">
                  {t("mission.step1.title")}
                </h3>

                <p className="mt-1.5 text-sm text-gray-500 leading-relaxed max-w-sm">
                  {t("mission.step1.description")}
                </p>
              </div>
            </div>

            {/* ================= 02 ================= */}

            <div
              className="
          absolute
          top-[190px]
          left-[75px]
          w-[calc(100%-75px)]
          flex
          items-center
          gap-5
          group
          transition-all
          duration-500
        "
            >
              {/* Number */}
              <div
                className="
            relative
            shrink-0
            w-[70px]
            h-[70px]
            rounded-full
            bg-white
            border
            border-emerald-200
            flex
            items-center
            justify-center
            shadow-lg
            shadow-emerald-900/5
            group-hover:border-emerald-500
            group-hover:shadow-emerald-500/20
            transition-all
            duration-500
          "
              >
                <div className="absolute inset-2 rounded-full bg-emerald-50 group-hover:bg-emerald-100 transition-colors duration-500" />

                <span className="relative text-sm font-black tracking-widest text-emerald-600">
                  02
                </span>
              </div>

              {/* Content */}
              <div className="pt-1">
                <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-emerald-500 mb-1">
                  {t("mission.step2.label")}
                </p>

                <h3 className="text-lg sm:text-xl font-black text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">
                  {t("mission.step2.title")}
                </h3>

                <p className="mt-1.5 text-sm text-gray-500 leading-relaxed max-w-sm">
                  {t("mission.step2.description")}
                </p>
              </div>
            </div>

            {/* ================= 03 ================= */}

            <div
              className="
          absolute
          top-[375px]
          left-[150px]
          w-[calc(100%-150px)]
          flex
          items-center
          gap-5
          group
          transition-all
          duration-500
        "
            >
              {/* Number */}
              <div
                className="
            relative
            shrink-0
            w-[70px]
            h-[70px]
            rounded-full
            bg-white
            border
            border-emerald-200
            flex
            items-center
            justify-center
            shadow-lg
            shadow-emerald-900/5
            group-hover:border-emerald-500
            group-hover:shadow-emerald-500/20
            transition-all
            duration-500
          "
              >
                <div className="absolute inset-2 rounded-full bg-emerald-50 group-hover:bg-emerald-100 transition-colors duration-500" />

                <span className="relative text-sm font-black tracking-widest text-emerald-600">
                  03
                </span>
              </div>

              {/* Content */}
              <div className="pt-1">
                <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-emerald-500 mb-1">
                  {t("mission.step3.label")}
                </p>

                <h3 className="text-lg sm:text-xl font-black text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">
                  {t("mission.step3.title")}
                </h3>

                <p className="mt-1.5 text-sm text-gray-500 leading-relaxed max-w-sm">
                  {t("mission.step3.description")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
    4. HOW IT WORKS
========================================================= */}

      <section
        id="how-it-works"
        ref={howRef}
        className="scroll-mt-24 relative mt-20 md:mt-20 overflow-hidden bg-white px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-14"
      >
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
          {/* =====================================================
        HEADER
    ===================================================== */}

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-center max-w-2xl mx-auto mb-16 lg:mb-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-center gap-3"
            >
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-emerald-400" />
              <span className="text-[15px] font-extrabold uppercase tracking-[0.28em] text-emerald-600">
                {t("howItWorks.label")}
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-400" />
            </motion.div>

            <h2
              className="
          mt-6
          text-xl
          sm:text-2xl
          lg:text-3xl
          font-black
          tracking-[-0.035em]
          text-gray-900
        "
            >
              {t("howItWorks.title")}
            </h2>

            <p
              className="
          text-gray-500
          text-sm
          md:text-base
          font-medium
          mt-5
          max-w-xl
          mx-auto
          leading-relaxed
        "
            >
              {t("howItWorks.description")}
            </p>
          </motion.div>

          <div className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-24">
            {/* Donor journey */}
            <div>
              <p className="font-display text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                {t("howItWorks.donorJourney")}
              </p>
              <p className="mt-1 text-[14px]  text-gray-600">
                {t("howItWorks.donorSubtitle")}
              </p>

              <div className="relative mt-10">
                <Trail progress={howPath} color="#10b981" />
                <div className="flex flex-col gap-14">
                  {donorSteps.map((step, i) => {
                    const dot = [howDot1, howDot2, howDot3][i];
                    return (
                      <div key={i} className="relative flex gap-8 pl-2">
                        <motion.div
                          style={{ opacity: dot, scale: dot }}
                          className="relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500 bg-white"
                        >
                          <step.icon className="h-4 w-4 text-gray-900" />
                        </motion.div>
                        <div className="pt-0.5">
                          <h4 className="text-lg font-semibold text-gray-900">
                            {step.title}
                          </h4>
                          <p className="mt-1.5 max-w-sm text-[14px] leading-6 text-gray-600">
                            {step.copy}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* NGO journey */}
            <div>
              <p className="font-display text-2xl font-bold bg-gradient-to-r from-yellow-600 to-yellow-500 bg-clip-text text-transparent">
                {t("howItWorks.ngoJourney")}
              </p>
              <p className="mt-1  text-[14px] text-gray-600">
                {t("howItWorks.ngoSubtitle")}
              </p>

              <div className="relative mt-10">
                <Trail progress={howPath} color="#f58a0f" />
                <div className="flex flex-col gap-14">
                  {ngoSteps.map((step, i) => {
                    const dot = [howDot1, howDot2, howDot3][i];
                    return (
                      <div key={i} className="relative flex gap-8 pl-2">
                        <motion.div
                          style={{ opacity: dot, scale: dot }}
                          className="relative z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border border-[#f58a0f] bg-white"
                        >
                          <step.icon className="h-4 w-4 text-gray-900" />
                        </motion.div>
                        <div className="pt-0.5">
                          <h4 className="text-lg font-semibold text-gray-900">
                            {step.title}
                          </h4>
                          <p className="mt-1.5 max-w-sm text-[14px] leading-6 text-gray-600">
                            {step.copy}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
    5. WHAT CAN YOU DONATE SECTION
========================================================= */}

      <section
        id="impact"
        className="relative w-full  overflow-hidden py-20 sm:py-20 lg:py-12"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-emerald-400" />

              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-emerald-600">
                {t("whatToDonate.label")}
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-400" />
            </div>

            <h2 className="mt-6 text-3xl font-black leading-[1.05] tracking-[-0.04em] text-gray-950 sm:text-2xl lg:text-2xl">
              {t("whatToDonate.titleStart")}
              <span className="block mt-2 bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                {t("whatToDonate.titleHighlight")}
              </span>
            </h2>

            <p className="mt-6 mx-auto max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
              {t("whatToDonate.description")}
            </p>
          </motion.div>

          {/* Donation Categories */}
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:mt-24">
            {[
              {
                image: foodonly,
                title: t("whatToDonate.food"),
                number: "01",
                shortDesc: t("whatToDonate.foodDesc"),
                longDesc: t("whatToDonate.foodLong"),
                color: "from-orange-500 to-amber-400",
                accent: "text-orange-600",
              },
              {
                image: clothesonly,
                title: t("whatToDonate.clothing"),
                number: "02",
                shortDesc: t("whatToDonate.clothingDesc"),
                longDesc: t("whatToDonate.clothingLong"),
                color: "from-emerald-500 to-green-400",
                accent: "text-emerald-600",
              },
              {
                image: essentials,
                title: t("whatToDonate.essentials"),
                number: "03",
                shortDesc: t("whatToDonate.essentialsDesc"),
                longDesc: t("whatToDonate.essentialsLong"),
                color: "from-blue-500 to-cyan-400",
                accent: "text-blue-600",
              },
            ].map((category, i) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.4 }}
                  className="relative overflow-hidden rounded-2xl shadow-lg"
                >
                  <img
                    src={category.image.src}
                    alt={`${category.title} donation`}
                    className="h-[350px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Number badge - top corner */}
                  <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 backdrop-blur-sm shadow-lg">
                      <span className="text-sm font-black text-gray-900">
                        {category.number}
                      </span>
                    </div>
                  </div>

                  {/* Content overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                    <div className="mb-3">
                      <h3 className="text-2xl sm:text-2xl font-black text-white tracking-tight leading-tight">
                        {category.title}
                      </h3>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm sm:text-base font-semibold text-white/95 leading-snug">
                        {category.shortDesc}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                        {category.longDesc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>

          {/* Bottom Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-12 text-center lg:mt-16"
          >
            <div className="mx-auto max-w-2xl">
              <div className="mb-4 flex items-center justify-center gap-4">
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-emerald-300" />
                <Heart className="h-5 w-5 text-emerald-500" />
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-emerald-300" />
              </div>

              <p className="text-lg font-serif italic text-gray-600 sm:text-xl">
                {t("whatToDonate.quote")}
              </p>

              <span className="mt-2 block bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent text-3xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
                {t("whatToDonate.highlight")}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. Bottom CTA Section */}
      <section className="mx-auto mt-20 mb-8 max-w-7xl px-4 sm:px-6">
        <div className="group relative overflow-hidden rounded-[2.75rem] border border-gray-200 bg-[#052e25] ">
          {/* ================================================= */}
          {/* Ambient background */}
          {/* ================================================= */}

          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-emerald-400/15 blur-[100px]" />

            <div className="absolute -bottom-52 -right-40 h-[600px] w-[600px] rounded-full bg-green-500/10 blur-[120px]" />

            <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04]" />

            <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.025]" />
          </div>

          {/* ================================================= */}
          {/* Fine grid */}
          {/* ================================================= */}

          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />

          {/* ================================================= */}
          {/* Floating decorative cards */}
          {/* ================================================= */}

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="absolute right-8 top-10 hidden rotate-3 rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4 backdrop-blur-xl lg:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15">
                <Heart className="h-4 w-4 text-emerald-300" />
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-200/50">
                  {t("cta.card1Label")}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-white">
                  {t("cta.card1Text")}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="absolute bottom-10 left-8 hidden -rotate-3 rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4 backdrop-blur-xl lg:block"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <ArrowUpRight className="h-4 w-4 text-emerald-200" />
              </div>

              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-200/50">
                  {t("cta.card2Label")}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-white">
                  {t("cta.card2Text")}
                </p>
              </div>
            </div>
          </motion.div>

          {/* ================================================= */}
          {/* Main content */}
          {/* ================================================= */}

          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center sm:px-10 md:py-28">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.07] px-4 py-2 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-300" />
                </span>

                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-100/80">
                  {t("cta.label")}
                </span>
              </div>
            </motion.div>

            {/* Heading */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="max-w-4xl text-[2.7rem] font-black leading-[0.98] tracking-[-0.055em] text-white sm:text-5xl md:text-7xl"
            >
              {t("cta.titleStart")}
              <br />
              <span className="bg-gradient-to-r from-emerald-200 via-green-100 to-white bg-clip-text text-transparent">
                {t("cta.titleHighlight")}
              </span>
            </motion.h2>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-7 max-w-2xl text-sm leading-7 text-emerald-50/60 sm:text-base"
            >
              {t("cta.description")}
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
            >
              <ButtonLink
                href="/register/role_selection"
                variant="orange"
                className="group/primary flex w-full items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-sm font-extrabold text-emerald-950 shadow-[0_12px_30px_-10px_rgba(255,255,255,0.35)] transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-50 hover:shadow-[0_18px_35px_-10px_rgba(255,255,255,0.4)] active:translate-y-0 active:scale-[0.98] sm:w-auto"
              >
                {t("cta.primary")}
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover/primary:-translate-y-0.5 group-hover/primary:translate-x-0.5"
                />
              </ButtonLink>

              <button className="group/secondary flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-8 py-4 text-sm font-bold text-white backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 active:translate-y-0 active:scale-[0.98] sm:w-auto">
                {t("cta.secondary")}

                <ArrowUpRight
                  size={17}
                  className="text-emerald-200 transition-transform duration-300 group-hover/secondary:-translate-y-0.5 group-hover/secondary:translate-x-0.5"
                />
              </button>
            </motion.div>

            {/* Bottom statement */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-12 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30"
            >
              <span className="h-px w-8 bg-white/10" />
              {t("cta.bottom")}
              <span className="h-px w-8 bg-white/10" />
            </motion.div>
          </div>

          {/* Bottom highlight */}
          <div className="absolute bottom-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-emerald-300/30 to-transparent" />
        </div>
      </section>
    </div>
  );
}
