import { z } from "zod";
import { locales } from "@/i18n/config";

export const variantId = z.string().regex(/^variant_[a-zA-Z0-9_-]{1,100}$/);
export const quantity = z.number().int().min(1).max(100000);
export const handleSchema = z
  .string()
  .min(1)
  .max(255)
  .regex(/^[\p{L}\p{N}][\p{L}\p{N}_.-]*$/u);
const samplePrice = z
  .number()
  .finite()
  .positive()
  .refine((amount) => Math.round(amount * 100) / 100 === amount)
  .optional();
export const productSchema = z.object({
  handle: handleSchema,
  title: z.string().min(1),
  description: z.string().nullish(),
  reference_image: z.boolean(),
  images: z
    .array(z.string())
    .transform((urls) =>
      urls.filter((url) => /^https:\/\//i.test(url)).slice(0, 10),
    ),
  variants: z
    .array(
      z.object({
        id: variantId,
        sample_price_usd: samplePrice,
        title: z.string(),
        sku: z.string().nullish(),
      }),
    )
    .min(1),
});
export type ShopProduct = z.infer<typeof productSchema>;
const itemSchema = z.object({ variant_id: variantId, quantity });
export const cartSchema = z
  .array(
    itemSchema.extend({
      title: z.string(),
      variant: z.string(),
      sample_price_usd: samplePrice,
      handle: handleSchema,
      image: z
        .string()
        .regex(/^https:\/\//i)
        .optional(),
    }),
  )
  .max(20);
export type Cart = z.infer<typeof cartSchema>;
export const submissionSchema = z
  .object({
    submission_key: z.string().uuid(),
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(254).toLowerCase(),
    destination: z.string().trim().min(1).max(160),
    notes: z.string().trim().max(2000),
    locale: z.enum(locales),
    items: z
      .array(itemSchema.strict())
      .min(1)
      .max(20)
      .refine(
        (items) =>
          new Set(items.map((i) => i.variant_id)).size === items.length,
      ),
    website: z.literal(""),
  })
  .strict();

export function addVariant(
  cart: Cart,
  product: ShopProduct,
  variantId: string,
  count: number,
): Cart | null {
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant || !quantity.safeParse(count).success) return null;
  const existing = cart.find((line) => line.variant_id === variantId);
  const amount = (existing?.quantity ?? 0) + count;
  if (amount > 100000 || (!existing && cart.length >= 20)) return null;
  return [
    ...cart.filter((line) => line.variant_id !== variantId),
    {
      variant_id: variantId,
      quantity: amount,
      title: product.title,
      handle: product.handle,
      variant: variant.title,
      sample_price_usd: variant.sample_price_usd,
      ...(product.images[0] ? { image: product.images[0] } : {}),
    },
  ];
}

export function sampleSubtotal(cart: Cart) {
  return (
    cart.reduce(
      (sum, line) =>
        sum + Math.round((line.sample_price_usd ?? 0) * 100) * line.quantity,
      0,
    ) / 100
  );
}

export function usd(amount: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "code",
  }).format(amount);
}
