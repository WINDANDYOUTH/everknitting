"use client";
import Image from "next/image";
import { shopImage } from "@/lib/collection";
import { ArrowLeft, ArrowRight, ShoppingCart, Trash2 } from "lucide-react";
import { sampleSubtotal, usd } from "@/lib/shop";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "./CartProvider";
import { button, eyebrow, heading, ShopFrame } from "./ShopFrame";
import { Quantity } from "./Quantity";

export function CartEmpty({ checkout = false }: { checkout?: boolean }) {
  const t = useTranslations("shop");
  const { ready } = useCart();

  return (
    <section
      role="status"
      className="mx-auto max-w-lg space-y-7 py-16 text-center"
    >
      <ShoppingCart
        className="mx-auto text-stone-500"
        size={36}
        strokeWidth={1.4}
      />
      <h1 className={heading}>{checkout ? t("checkout") : t("cart")}</h1>
      {ready && (
        <>
          <p className="text-lg font-medium">{t("empty")}</p>
          <p className="leading-relaxed text-muted-foreground">
            {t("emptyHint")}
          </p>
          <Link className={button} href="/shop">
            {t("browse")}
            <ArrowRight size={17} />
          </Link>
        </>
      )}
    </section>
  );
}

export function CartLines({ editable = false }: { editable?: boolean }) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const { cart, saveCart } = useCart();
  return (
    <ul className="divide-y divide-border">
      {cart.map((line) => (
        <li
          key={line.variant_id}
          className="flex flex-wrap items-center gap-x-4 gap-y-3 py-5"
        >
          <Link
            className="flex min-w-0 flex-1 items-center gap-3 hover:underline"
            href={"/shop/" + encodeURIComponent(line.handle)}
          >
            <span className="relative block h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f0ece6] sm:h-24 sm:w-20">
              <Image
                alt=""
                fill
                unoptimized
                referrerPolicy="no-referrer"
                src={
                  (line.image && shopImage(line.image)) ||
                  "/brand/everknitting-symbol-cocoa.svg"
                }
                className={line.image ? "object-cover" : "object-contain p-4"}
              />
            </span>
            <span className="min-w-0 break-words">
              <span className="font-medium">{line.title}</span>
              <span className="mt-1 block text-sm text-muted-foreground">
                {line.sample_price_usd
                  ? t("sample") + " · " + usd(line.sample_price_usd, locale)
                  : line.variant === "Made to order"
                    ? t("made")
                    : line.variant}
              </span>
            </span>
          </Link>
          {editable ? (
            <div className="flex w-full items-center justify-between gap-3 pl-[76px] sm:w-auto sm:pl-0">
              <Quantity
                value={line.quantity}
                onChange={(quantity) =>
                  saveCart(
                    cart.map((item) =>
                      item === line ? { ...item, quantity } : item,
                    ),
                  )
                }
              />
              <button
                type="button"
                className="rounded-full p-3 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={t("remove") + " " + line.title}
                onClick={() => saveCart(cart.filter((item) => item !== line))}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ) : (
            <span className="text-sm tabular-nums">× {line.quantity}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function CartTotals() {
  const t = useTranslations("shop");
  const { cart, total } = useCart();
  const locale = useLocale();
  const subtotal = sampleSubtotal(cart);
  return (
    <dl className="space-y-3 border-y border-border py-5 text-sm">
      <div className="flex items-start justify-between gap-4">
        <dt>{t("quantity")}</dt>
        <dd className="font-medium tabular-nums">{total}</dd>
      </div>
      {subtotal > 0 && (
        <div className="flex items-start justify-between gap-4">
          <dt>{t("subtotal")}</dt>
          <dd className="text-right font-medium tabular-nums">
            {usd(subtotal, locale)}
          </dd>
        </div>
      )}
      {cart.some((line) => !line.sample_price_usd) && (
        <div className="flex items-start justify-between gap-4">
          <dt>{t("made")}</dt>
          <dd className="text-right font-medium">{t("byQuote")}</dd>
        </div>
      )}
      <div className="flex items-start justify-between gap-4">
        <dt>{t("total")}</dt>
        <dd className="text-right font-medium">{t("onInvoice")}</dd>
      </div>
    </dl>
  );
}

export function CartPage() {
  const t = useTranslations("shop");
  const { cart, total } = useCart();
  return (
    <ShopFrame>
      {!cart.length ? (
        <CartEmpty />
      ) : (
        <>
          <Link
            href="/shop"
            className="mb-7 inline-flex items-center gap-2 text-sm hover:underline"
          >
            <ArrowLeft size={16} />
            {t("browse")}
          </Link>
          <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
            <section>
              <h1 className={heading + " border-b border-border pb-6"}>
                {t("cart")}{" "}
                <span className="font-sans text-xl text-muted-foreground">
                  ({total})
                </span>
              </h1>
              <CartLines editable />
            </section>
            <aside className="space-y-5 rounded-2xl border border-border bg-muted/30 p-6 sm:p-8">
              <h2 className={eyebrow}>{t("summary")}</h2>
              <CartTotals />
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t("manual")}
              </p>
              <Link href="/checkout" className={button + " w-full"}>
                {t("checkout")}
                <ArrowRight size={17} />
              </Link>
            </aside>
          </div>
        </>
      )}
    </ShopFrame>
  );
}
