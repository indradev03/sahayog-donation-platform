"use client";

import Image from "next/image";
import { ArrowUpRight, Heart, CheckCircle, ChevronDown, Mail, Phone, Clock, ShieldCheck, FileText, Send } from "lucide-react";
import { LazyMotion, domAnimation, m, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/legalSupport";
import "@/app/contexts/translations/landing";
import { useState } from "react";
import community from "@/app/assets/community.png";
import foodonly from "@/app/assets/foodonly.png";
import clothesonly from "@/app/assets/clothesonly.png";
import essentials from "@/app/assets/essentials.png";

const MotionImage = m.create(Image);

/* ---------- Accordion primitive, shared by Privacy + Terms ---------- */
interface LegalItem {
  title: string;
  body: string;
}

function LegalAccordion({ items }: { items: LegalItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="mt-8 divide-y divide-gray-200 border-t border-gray-200">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={item.title}>
            <button
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 py-6 text-left"
              aria-expanded={isOpen}
            >
              <span className="text-base font-semibold text-gray-950 sm:text-lg">
                {item.title}
              </span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-gray-500 transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <m.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <p className="pb-6 max-w-2xl text-sm leading-relaxed text-gray-600">
                    {item.body}
                  </p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Privacy Policy Data ---------- */
const getPrivacyItems = (t: any) => [
  {
    title: t("about.privacy.collectTitle"),
    body: t("about.privacy.collectBody"),
  },
  {
    title: t("about.privacy.useTitle"),
    body: t("about.privacy.useBody"),
  },
  {
    title: t("about.privacy.seeTitle"),
    body: t("about.privacy.seeBody"),
  },
  {
    title: t("about.privacy.controlsTitle"),
    body: t("about.privacy.controlsBody"),
  },
];

/* ---------- Terms & Conditions Data ---------- */
const getTermsItems = (t: any) => [
  {
    title: t("about.terms.donorTitle"),
    body: t("about.terms.donorBody"),
  },
  {
    title: t("about.terms.ngoTitle"),
    body: t("about.terms.ngoBody"),
  },
  {
    title: t("about.terms.notAllowedTitle"),
    body: t("about.terms.notAllowedBody"),
  },
  {
    title: t("about.terms.wrongTitle"),
    body: t("about.terms.wrongBody"),
  },
];

export default function DonorAboutPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const privacyItems = getPrivacyItems(t);
  const termsItems = getTermsItems(t);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <LazyMotion features={domAnimation} strict>
    <div className="w-full">
      {/* About Section from Landing Page */}
      <section id="about" className="relative w-full overflow-hidden py-24 md:py-12 bg-[#fcfcfc]">
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          {/* Top label */}
          <m.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4"
          >
            <span className="text-[15px] font-extrabold uppercase tracking-[0.28em] text-emerald-700">
              {t("about.label")}
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-400" />
          </m.div>

          {/* Main editorial area */}
          <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            {/* LEFT — Text */}
            <m.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="relative z-10"
            >
              {/* Small number */}
              <div className="mb-7 flex items-center gap-3">
                <span className="font-mono text-xs text-emerald-700">01</span>
                <span className="h-px w-8 bg-gray-300" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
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
            </m.div>

            {/* RIGHT — Image */}
            <m.div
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
                <MotionImage
                  initial={{ scale: 1.08 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 1.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  src={community}
                  sizes="(min-width: 1280px) 675px, (min-width: 1024px) 55vw, 100vw"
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
              <m.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5, duration: 1 }}
                className="absolute -right-8 top-10 hidden h-px w-24 origin-left bg-emerald-400 lg:block"
              />
            </m.div>
          </div>

          {/* Vision / Mission / Impact */}
          <div className="mt-22 border-t border-gray-200">
            <div className="grid md:grid-cols-3">
              {/* Vision */}
              <m.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="border-b border-gray-200 py-10 md:border-b-0 md:border-r md:pr-10"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-xs text-emerald-700">02</span>
                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">
                  {t("vision.label")}
                </p>

                <h3 className="text-2xl font-bold tracking-tight text-gray-950">
                  {t("vision.title")}
                </h3>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  {t("vision.description")}
                </p>
              </m.div>

              {/* Values */}
              <m.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="border-b border-gray-200 py-10 md:border-b-0 md:border-r md:px-10"
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-xs text-emerald-700">03</span>
                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">
                  {t("values.label")}
                </p>

                <h3 className="text-2xl font-bold tracking-tight text-gray-950">
                  {t("values.title")}
                </h3>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  {t("values.description")}
                </p>
              </m.div>

              {/* Impact */}
              <m.div
                className="py-10 md:pl-10"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-xs text-emerald-700">04</span>
                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">
                  {t("impact.label")}
                </p>

                <h3 className="text-2xl font-bold tracking-tight text-gray-950">
                  {t("impact.title")}
                </h3>

                <p className="mt-4 text-sm leading-6 text-gray-500">
                  {t("impact.description")}
                </p>
              </m.div>
            </div>
          </div>
        </div>
      </section>

      {/* What Can You Donate Section */}
      <section id="whatToDonate" className="relative w-full overflow-hidden py-20 sm:py-20 lg:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* Section Header */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-emerald-400" />
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-emerald-700">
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
          </m.div>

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
                accent: "text-orange-700",
              },
              {
                image: clothesonly,
                title: t("whatToDonate.clothing"),
                number: "02",
                shortDesc: t("whatToDonate.clothingDesc"),
                longDesc: t("whatToDonate.clothingLong"),
                color: "from-emerald-500 to-green-400",
                accent: "text-emerald-700",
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
              <m.div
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
                <m.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.4 }}
                  className="relative overflow-hidden rounded-2xl shadow-lg"
                >
                  <Image
                    src={category.image}
                    sizes="(min-width: 1280px) 390px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw"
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
                </m.div>
              </m.div>
            ))}
          </div>

        </div>
      </section>

      {/* Policies and Support Main Heading */}
      <section className="relative w-full overflow-hidden py-16 bg-white">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <m.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-emerald-400" />
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-emerald-700">
                {t("about.policiesSupport.label")}
              </span>
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-emerald-400" />
            </div>

            <p className="mt-6 mx-auto max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
              {t("about.policiesSupport.description")}
            </p>
          </m.div>
        </div>
      </section>

      {/* Privacy Policy Section - New Accordion Design */}
      <section id="privacy" className="relative w-full overflow-hidden py-24 md:py-16 bg-[#fcfcfc]">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <m.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div className="flex items-center gap-2 text-emerald-700 mb-4">

              <span className="text-base font-extrabold uppercase tracking-wider">{t("about.privacy.label")}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-gray-650 sm:text-xl">
              {t("about.privacy.title")}
            </h2>
            <p className="mt-3 max-w-2xl text-gray-600 text-sm">
              {t("about.privacy.description")}
            </p>
          </m.div>

          <LegalAccordion items={privacyItems} />
        </div>
      </section>

      {/* Divider Line */}
      <div className="w-full border-t border-gray-200"></div>

      {/* Terms & Conditions Section - New Accordion Design */}
      <section id="terms" className="relative w-full overflow-hidden py-24 md:py-16 bg-white">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <m.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div className="flex items-center gap-2 text-emerald-700 mb-4">

              <span className="text-base font-extrabold uppercase tracking-wider">{t("about.terms.label")}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-xl">
              {t("about.terms.title")}
            </h2>
            <p className="mt-3 max-w-2xl text-gray-600 text-sm">
              {t("about.terms.description")}
            </p>
          </m.div>

          <LegalAccordion items={termsItems} />
        </div>
      </section>

      {/* Divider Line */}
      <div className="w-full border-t border-gray-200"></div>

      {/* Contact Support Section - New Form Design */}
      <section id="support" className="relative w-full overflow-hidden py-24 md:py-16 bg-[#fcfcfc]">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <m.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div className="flex items-center gap-2 text-emerald-700 mb-4">

              <span className="text-base font-extrabold uppercase tracking-wider">{t("about.support.label")}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-gray-950 sm:text-xl">
              {t("about.support.title")}
            </h2>
            <p className="mt-3 max-w-2xl text-gray-600 text-sm">
              {t("about.support.description")}
            </p>
          </m.div>

          <div className="grid gap-12 md:grid-cols-[1.4fr_1fr]">
            <m.form
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">{t("about.support.formName")}</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder={t("about.support.formNamePlaceholder")}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">{t("about.support.formEmail")}</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder={t("about.support.formEmailPlaceholder")}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">{t("about.support.formMessage")}</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
                  placeholder={t("about.support.formMessagePlaceholder")}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-800 shadow-lg shadow-emerald-500/20"
              >
                <Send size={16} />
                {sent ? t("about.support.formSent") : t("about.support.formSubmit")}
              </button>
              {sent && (
                <p className="text-sm text-emerald-700 font-medium">
                  {t("about.support.formSuccess", { email: form.email })}
                </p>
              )}
            </m.form>

            <m.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-8 border-t border-gray-200 pt-8 md:border-l md:border-t-0 md:pl-12 md:pt-0"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                  <Mail size={20} className="text-emerald-700" />
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-950">{t("about.support.contactEmail")}</p>
                  <p className="text-sm text-gray-600 mt-1">{t("about.support.emailValue")}</p>
                  <p className="text-xs text-gray-500 mt-1">{t("about.support.emailResponse")}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                  <Phone size={20} className="text-green-700" />
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-950">{t("about.support.contactPhone")}</p>
                  <p className="text-sm text-gray-600 mt-1">{t("about.support.phoneValue")}</p>
                  <p className="text-xs text-gray-500 mt-1">{t("about.support.phoneUrgent")}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <Clock size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-base font-semibold text-gray-950">{t("about.support.contactHours")}</p>
                  <p className="text-sm text-gray-600 mt-1">{t("about.support.hoursValue")}</p>
                </div>
              </div>
            </m.div>
          </div>
        </div>
      </section>
    </div>
    </LazyMotion>
  );
}
