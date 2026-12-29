"use client";

import Image from "next/image";
import Link from "next/link";
import donorImage from "@/app/assets/donor-role-selection.png";
import ngoimage from "@/app/assets/ngo-role-selection.png";
import { ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/roleSelection";

export default function RoleSelection() {
  const { t } = useLanguage();
  return (
    <main className="min-h-screen bg-page text-[#1B2A24] dark:text-gray-950 antialiased">
      {/* -------------------------------------------------
          HERO
      -------------------------------------------------- */}
      <section className="px-5 pb-16 pt-32 sm:px-8 sm:pb-20 sm:pt-36 lg:px-12">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              {t("role.tagline")}
            </p>

            <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-gray-950 sm:text-5xl md:text-6xl lg:text-[49px]">
              {t("role.titleStart")}
              <span className="block bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                {t("role.titleHighlight")}
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
              {t("role.description")}
            </p>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------
          ROLE CARDS
      -------------------------------------------------- */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-2">
          
          {/* DONOR */}
          <Link
            href="/register/donor"
            className="group overflow-hidden rounded-[22px] border border-gray-200 bg-white"
          >
            <div className="relative h-[280px] overflow-hidden sm:h-[320px]">
              <Image
                src={donorImage}
                sizes="(min-width: 1024px) 610px, 100vw"
                alt="Donor sharing useful items with the community"
                fill
                priority
                className="object-cover"
              />

              {/* subtle overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />

              {/* category */}
              <div className="absolute left-5 top-5">
                <span className="rounded-full border border-white/40 bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1B2A24] dark:text-gray-950 backdrop-blur-sm">
                  {t("role.donor")}
                </span>
              </div>

              {/* image text */}
              <div className="absolute bottom-5 left-5 right-5">
                <p className="max-w-md text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {t("role.donorImageText")}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-gray-950 sm:text-2xl">
                    {t("role.becomeDonor")}
                  </h2>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-gray-600">
                    {t("role.donorDescription")}
                  </p>
                </div>

                <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 sm:flex">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-gray-200 pt-5">
                <FeatureOrange text={t("role.donorFeature1")} />
                <FeatureOrange text={t("role.donorFeature2")} />
                <FeatureOrange text={t("role.donorFeature3")} />
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-orange-700">
                {t("role.continueDonor")}
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </Link>

          {/* NGO */}
          <Link
            href="/register/ngo"
            className="group overflow-hidden rounded-[22px]   bg-[#1B1F2B]"
          >
            <div className="relative h-[280px] overflow-hidden sm:h-[320px]">
              <Image
                src={ngoimage}
                sizes="(min-width: 1024px) 610px, 100vw"
                alt="NGO volunteers supporting the community"
                fill
                priority
                className="object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

              <div className="absolute left-5 top-5">
                <span className="rounded-full border border-white/40 bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1B2A24] dark:text-gray-950 backdrop-blur-sm">
                  {t("role.ngo")}
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5">
                <p className="max-w-md text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {t("role.ngoImageText")}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    {t("role.registerNgo")}
                  </h2>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-gray-300">
                    {t("role.ngoDescription")}
                  </p>
                </div>

                <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-600 text-white sm:flex">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-5 space-y-2.5 border-t border-gray-700 pt-5">
                <FeatureEmerald text={t("role.ngoFeature1")} />
                <FeatureEmerald text={t("role.ngoFeature2")} />
                <FeatureEmerald text={t("role.ngoFeature3")} />
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-emerald-400">
                {t("role.continueNgo")}
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* -------------------------------------------------
          HOW IT WORKS
      -------------------------------------------------- */}
      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1000px]">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              {t("role.gettingStarted")}
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-gray-950 sm:text-4xl">
              {t("role.threeSteps")}
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <Step
              number="01"
              title={t("role.step1Title")}
              description={t("role.step1Description")}
            />

            <Step
              number="02"
              title={t("role.step2Title")}
              description={t("role.step2Description")}
            />

            <Step
              number="03"
              title={t("role.step3Title")}
              description={t("role.step3Description")}
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------
          LOGIN
      -------------------------------------------------- */}
      <section className="border-t border-gray-200 px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-center gap-4 sm:flex-row">
          <p className="text-sm text-gray-600">
            {t("role.hasAccount")}
          </p>

          <Link
            href="/login"
            className="text-sm font-semibold text-orange-700 transition-colors hover:text-orange-800"
          >
            {t("role.signIn")}
          </Link>
        </div>
      </section>
    </main>
  );
}

/* -------------------------------------------------
   FEATURE ORANGE (Donor)
-------------------------------------------------- */

function FeatureOrange({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-gray-600">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-700">
        <Check className="h-3 w-3" strokeWidth={2.5} />
      </span>
      <span>{text}</span>
    </div>
  );
}

/* -------------------------------------------------
   FEATURE EMERALD (NGO)
-------------------------------------------------- */

function FeatureEmerald({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-gray-300">
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-900/50 text-emerald-400">
        <Check className="h-3 w-3" strokeWidth={2.5} />
      </span>
      <span>{text}</span>
    </div>
  );
}

/* -------------------------------------------------
   STEP
-------------------------------------------------- */

function Step({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="relative">
      <p className="text-sm font-semibold tracking-[0.15em] text-emerald-700">
        {number}
      </p>

      <h3 className="mt-4 text-lg font-semibold tracking-tight text-gray-950">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        {description}
      </p>
    </div>
  );
}