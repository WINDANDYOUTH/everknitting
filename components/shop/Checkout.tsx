"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { submitOrder } from "@/app/actions/submit-order";
import { useCart } from "./CartProvider";
import { CartEmpty, CartLines, CartTotals } from "./Cart";
import { button, eyebrow, heading, field, label, ShopFrame } from "./ShopFrame";

export function Checkout() {
  const t = useTranslations("shop");
  const nav = useTranslations("navigation");
  const locale = useLocale();
  const { cart, saveCart } = useCart();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const key = useRef("");
  const submitting = useRef(false);
  const cartRef = useRef(cart);
  useEffect(() => {
    cartRef.current = cart;
    key.current = "";
  }, [cart]);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !cart.length) return;
    const fields = new FormData(event.currentTarget);
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      key.current ||= crypto.randomUUID();
      const result = await submitOrder({
        submission_key: key.current,
        locale,
        ...Object.fromEntries(fields),
        items: cart.map(({ variant_id, quantity }) => ({
          variant_id,
          quantity,
        })),
      });
      if (result.reference !== undefined) {
        setReference(result.reference);
        if (cartRef.current === cart) saveCart([]);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else setError(t(result.error));
    } catch {
      setError(t("offline"));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <ShopFrame>
      {reference ? (
        <section className="mx-auto max-w-lg py-12 text-center" role="status">
          <Check
            size={44}
            className="mx-auto mb-6 rounded-full bg-emerald-100 p-2 text-emerald-900"
          />
          <h1 className={heading}>{t("received")}</h1>
          <p className="my-6 text-xl font-medium">
            {t("reference")} <strong>{reference}</strong>
          </p>
          <p className="text-muted-foreground leading-relaxed">
            {t("receipt")}
          </p>

          <Link href="/" className={button + " mt-7"}>
            {nav("home")}
            <ArrowRight size={18} />
          </Link>
        </section>
      ) : !cart.length ? (
        <CartEmpty checkout />
      ) : (
        <>
          <Link
            href="/cart"
            className="mb-6 inline-flex items-center gap-2 text-sm hover:underline"
          >
            <ArrowLeft size={16} />
            {t("cart")}
          </Link>
          <h1 className={heading + " mb-8"}>{t("checkout")}</h1>
          <div className="grid items-start gap-8 lg:grid-cols-[1.12fr_1fr] lg:gap-20">
            <aside className="space-y-3 rounded-2xl border border-border bg-muted/30 p-5 sm:p-7 lg:col-start-2 lg:row-start-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className={eyebrow}>{t("summary")}</h2>
                <Link
                  className="text-sm underline underline-offset-4"
                  href="/cart"
                >
                  {t("edit")}
                </Link>
              </div>
              <CartLines />
              <CartTotals />
              <p className="pt-2 text-sm leading-relaxed text-muted-foreground">
                {t("next")}
              </p>
            </aside>
            <form
              onSubmit={send}
              onChange={() => {
                key.current = "";
                setError("");
              }}
            >
              <fieldset className="space-y-5 min-w-0" disabled={busy}>
                <legend className={eyebrow + " mb-5"}>{t("contact")}</legend>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={label}>
                    {t("name")}
                    <input
                      className={field}
                      name="name"
                      required
                      autoComplete="name"
                      maxLength={100}
                    />
                  </label>
                  <label className={label}>
                    {t("email")}
                    <input
                      className={field}
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      maxLength={254}
                    />
                  </label>
                </div>
                <label className={label}>
                  {t("destination")}
                  <input
                    className={field}
                    name="destination"
                    required
                    maxLength={160}
                  />
                </label>
                <label className={label}>
                  {t("notes")}
                  <textarea
                    className={field}
                    name="notes"
                    rows={4}
                    maxLength={2000}
                    placeholder={t("hint")}
                  />
                </label>
                <input
                  name="website"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground leading-6">
                  {t("manual")}
                </p>
                {error && (
                  <p role="alert" className="text-red-600">
                    {error}
                  </p>
                )}
                <button
                  className={button + " w-full"}
                  disabled={busy || cart.some((i) => !i.quantity)}
                >
                  {busy ? t("sending") : t("submit")}
                  <ArrowRight size={18} />
                </button>
              </fieldset>
            </form>
          </div>
        </>
      )}
    </ShopFrame>
  );
}
