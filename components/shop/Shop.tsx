"use client";
import Image from "next/image";
import { shopImage } from "@/lib/collection";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { addVariant, usd, type ShopProduct } from "@/lib/shop";
import { useCart } from "./CartProvider";
import { ShopFrame, button, heading, eyebrow, field, label } from "./ShopFrame";
import { Quantity } from "./Quantity";
function Gallery({ product }: { product: ShopProduct }) {
  const t = useTranslations("shop");
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState(false);
  const image = product.images[index];
  return (
    <figure className="min-w-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#eee9e1] md:aspect-[5/6] lg:aspect-square">
        {!broken && image ? (
          <Image
            alt={product.title}
            fill
            priority
            unoptimized
            referrerPolicy="no-referrer"
            className="object-cover"
            src={shopImage(image)}
            onError={() => setBroken(true)}
          />
        ) : (
          <Image
            src="/brand/everknitting-symbol-cocoa.svg"
            fill
            unoptimized
            alt="Ever Knitting"
            className="object-contain p-[32%]"
          />
        )}
      </div>
      {product.images.length > 1 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {product.images.map((src, i) => (
            <button
              type="button"
              key={src}
              aria-pressed={i === index}
              onClick={() => {
                setBroken(false);
                setIndex(i);
              }}
              className="rounded-lg overflow-hidden border-2 border-transparent aria-pressed:border-current"
            >
              <Image
                width={72}
                height={72}
                unoptimized
                referrerPolicy="no-referrer"
                alt={product.title + " " + (i + 1)}
                src={shopImage(src)}
                className="object-cover size-16"
              />
            </button>
          ))}
        </div>
      )}
      {product.reference_image && (
        <figcaption className="mt-3 text-sm text-muted-foreground">
          {t("referenceImage")}
        </figcaption>
      )}
    </figure>
  );
}

export function Shop({ product }: { product: ShopProduct }) {
  const t = useTranslations("shop");
  const nav = useTranslations("navigation");
  const router = useRouter();
  const { cart, saveCart, ready } = useCart();
  const locale = useLocale();
  const sample = product.variants.find((v) => v.sample_price_usd);
  const [variant, setVariant] = useState(sample?.id ?? product.variants[0].id);
  const price = product.variants.find(
    (v) => v.id === variant,
  )?.sample_price_usd;
  const [count, setCount] = useState(1);
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);
  function add() {
    const next = addVariant(cart, product, variant, count);
    if (!next) {
      setError(t("cartLimit"));
      return;
    }
    setMoving(true);
    saveCart(next);
    router.push("/cart");
  }
  return (
    <ShopFrame>
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-2 text-sm hover:underline"
      >
        <ArrowLeft size={16} />
        {nav("shop")}
      </Link>
      <div className="grid items-center gap-7 md:grid-cols-[1.15fr_1fr] md:gap-12 lg:gap-20">
        <Gallery product={product} />
        <section className="min-w-0">
          <p className={eyebrow}>{price ? t("sample") : t("made")}</p>
          <h1 className={heading + " mt-4"}>{product.title}</h1>
          <p className="mt-4 text-xl font-medium tabular-nums">
            {price ? usd(price, locale) : t("byQuote")}
          </p>
          {price ? (
            <p className="mt-4 text-muted-foreground leading-7">
              {t("sampleNote")}
            </p>
          ) : (
            product.description && (
              <p className="mt-5 whitespace-pre-line break-words text-base leading-7 text-muted-foreground">
                {product.description}
              </p>
            )
          )}
          <div className="mt-7 space-y-5 border-t border-border pt-6">
            {product.variants.length > 1 && (
              <label className={label}>
                {t("variant")}
                <select
                  className={field}
                  value={variant}
                  onChange={(e) => setVariant(e.target.value)}
                >
                  {product.variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.sample_price_usd
                        ? t("sample")
                        : v.title === "Made to order"
                          ? t("made")
                          : v.title + (v.sku ? " · " + v.sku : "")}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {product.variants.length === 1 &&
              product.variants[0].title !== "Made to order" && (
                <p className="text-sm">{product.variants[0].title}</p>
              )}
            <div className="flex items-center justify-between gap-2 text-sm font-medium">
              {t("quantity")}
              <Quantity value={count} onChange={setCount} />
            </div>
            <button
              type="button"
              onClick={add}
              disabled={!ready || !count || moving}
              className={button + " w-full"}
            >
              {t("add")}
              <ShoppingCart size={18} />
            </button>
            {error && (
              <p role="alert" className="text-red-600">
                {error}
              </p>
            )}
            <p className="text-sm text-muted-foreground leading-6">
              {t("manual")}
            </p>
          </div>
        </section>
      </div>
    </ShopFrame>
  );
}
