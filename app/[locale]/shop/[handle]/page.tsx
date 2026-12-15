import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { publicStyles } from "@/lib/collection";
import { loadShopProduct } from "@/lib/shop-server";
import { BUSINESS_CONTACT } from "@/lib/contact";
import { Shop } from "@/components/shop/Shop";

export const runtime = "edge";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; handle: string }>;
}): Promise<Metadata> {
  const { locale, handle } = await params;
  const listed = publicStyles.includes(handle);
  const t = await getTranslations({ locale, namespace: "shop" });
  return {
    title: listed ? t("collection") : t("made"),
    robots: { index: listed, follow: listed },
    referrer: "no-referrer",
  };
}

export default async function OrderLink({
  params,
}: {
  params: Promise<{ locale: string; handle: string }>;
}) {
  const { locale, handle } = await params;
  setRequestLocale(locale);
  const product = await loadShopProduct(handle);
  if (!product) notFound();
  const t = await getTranslations("shop");
  if (product === "offline")
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="text-2xl font-medium">Ever Knitting</h1>
        <p className="my-4">{t("loadError")}</p>
        <a className="underline" href={BUSINESS_CONTACT.emailHref}>
          {BUSINESS_CONTACT.email}
        </a>
      </main>
    );
  return <Shop key={handle} product={product} />;
}
