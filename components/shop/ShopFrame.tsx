"use client";

import { type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Header from "@/components/sections/Header";
import { BUSINESS_CONTACT } from "@/lib/contact";

export const button =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#42352e] text-white px-6 py-3.5 font-medium transition hover:bg-[#665044] disabled:opacity-50 dark:bg-stone-100 dark:text-stone-900";
export const heading =
  "font-serif text-4xl leading-tight tracking-tight sm:text-5xl text-balance break-words";
export const eyebrow =
  "text-xs uppercase tracking-[0.16em] font-medium text-muted-foreground";
export const field =
  "block w-full rounded-lg border border-stone-300 dark:border-stone-600 bg-background p-3 text-base font-normal mt-2";
export const label = "block text-sm font-medium";

export function ShopFrame({ children }: { children: ReactNode }) {
  const t = useTranslations("footer");
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pt-16 sm:px-8 sm:pt-20 lg:px-12">
        <main className="flex-1 py-8 sm:py-12">{children}</main>
        <footer className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border py-7 text-sm text-muted-foreground">
          <span className="mr-auto">Ever Knitting</span>
          <Link href="/privacy" className="hover:underline">
            {t("privacy")}
          </Link>
          <Link href="/terms" className="hover:underline">
            {t("terms")}
          </Link>
          <a
            className="underline underline-offset-4"
            href={BUSINESS_CONTACT.emailHref}
          >
            {BUSINESS_CONTACT.email}
          </a>
        </footer>
      </div>
    </div>
  );
}
