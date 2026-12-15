import "server-only";
import { handleSchema, productSchema } from "./shop";

export async function medusaRequest(path: string, body?: unknown) {
  const origin = process.env.EVERKNITTING_MEDUSA_URL;
  const key = process.env.EVERKNITTING_PUBLISHABLE_KEY;
  const secret = process.env.EVERKNITTING_DRAFT_TOKEN;
  if (!origin || !key || (body && (!secret || secret.length < 32)))
    throw Error("Shop not configured");
  const url = new URL(origin);
  if (
    url.protocol !== "https:" &&
    !["127.0.0.1", "localhost"].includes(url.hostname)
  ) {
    throw Error("HTTPS required");
  }
  const headers = new Headers({ "x-publishable-api-key": key });
  if (body) {
    headers.set("Content-Type", "application/json");
    headers.set("x-everknitting-token", secret!);
  }
  return fetch(url.origin + "/store/everknitting/" + path, {
    method: body ? "POST" : "GET",
    headers,
    redirect: "error",
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(path === "invoice" ? 45000 : 15000),
  });
}

export async function loadShopProduct(handle: string) {
  if (!handleSchema.safeParse(handle).success) return null;
  try {
    const response = await medusaRequest(
      "products/" + encodeURIComponent(handle),
    );
    if (response.status === 404) return null;
    if (!response.ok) return "offline" as const;
    const product = productSchema.parse((await response.json()).product);
    return product.handle === handle ? product : null;
  } catch {
    return "offline" as const;
  }
}
