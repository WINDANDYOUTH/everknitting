import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Checkout } from "@/components/shop/Checkout";

export const runtime = "edge";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return {
    title: t("checkout"),
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}
export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Checkout />;
}
