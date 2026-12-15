import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { generateAlternateLanguages } from "@/components/seo/AlternateLanguages";
import { ShopFrame } from "@/components/shop/ShopFrame";
import { publicStyles, shopImage } from "@/lib/collection";
import { usd } from "@/lib/shop";
import { loadShopProduct } from "@/lib/shop-server";

export const runtime = "edge";
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return {
    title: t("collection"),
    description: t("intro"),
    alternates: {
      canonical: "/" + locale + "/shop",
      languages: generateAlternateLanguages("/shop"),
    },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("shop");
  const results = await Promise.all(
    publicStyles.map((handle) => loadShopProduct(handle)),
  );
  const styles = results.flatMap((product) => {
    if (!product || product === "offline") return [];
    const price = product.variants.find(
      (v) => v.sample_price_usd,
    )?.sample_price_usd;
    return price ? [{ product, price }] : [];
  });
  return (
    <ShopFrame>
      <section aria-labelledby="shop-title">
        <header className="mb-8 flex flex-col gap-4 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
          <h1
            className="font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl"
            id="shop-title"
          >
            {t("collection")}
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">
            {t("intro")}
          </p>
        </header>
        {styles.length > 0 && (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {styles.map(({ product, price }, i) => (
              <li key={product.handle}>
                <Link
                  href={"/shop/" + product.handle}
                  className="group block rounded-lg focus-visible:outline-offset-4"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-[#eee9e1]">
                    <Image
                      alt=""
                      fill
                      unoptimized
                      priority={i < 2}
                      referrerPolicy="no-referrer"
                      className={
                        product.images.length
                          ? "object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                          : "object-contain p-[30%]"
                      }
                      src={
                        product.images.length
                          ? shopImage(product.images[0])
                          : "/brand/everknitting-symbol-cocoa.svg"
                      }
                    />
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <h2 className="min-h-[2.75em] font-serif text-lg leading-snug sm:min-h-0 group-hover:underline underline-offset-4 sm:text-xl">
                      {product.title}
                    </h2>
                    <ArrowUpRight
                      className="mt-1 hidden shrink-0 sm:block"
                      size={18}
                      aria-hidden
                    />
                  </div>
                  <p className="mt-2 text-sm font-medium tabular-nums">
                    {usd(price, locale)}{" "}
                    <span className="text-muted-foreground font-normal">
                      / {t("sample")}
                    </span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {styles.some(({ product }) => product.reference_image) && (
          <p className="mt-6 text-sm text-muted-foreground">
            {t("referenceImage")}
          </p>
        )}
        {(!styles.length || results.includes("offline")) && (
          <p role="status" className="my-8 text-muted-foreground">
            {t("loadError")}
          </p>
        )}
      </section>
      <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-7 sm:mt-9">
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {t("bulk")}
        </p>
        <Link
          href="/contact-us"
          className="inline-flex items-center gap-2 font-medium underline underline-offset-4"
        >
          {t("quote")}
          <ArrowUpRight size={17} aria-hidden />
        </Link>
      </aside>
    </ShopFrame>
  );
}
