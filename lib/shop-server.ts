import "server-only";
import { getOptionalRequestContext } from "@cloudflare/next-on-pages";
import { handleSchema, productSchema } from "./shop";

export async function medusaRequest(path: string, body?: unknown) {
  const env = getOptionalRequestContext()?.env as
    | Record<string, string | undefined>
    | undefined;
  const origin =
    env?.EVERKNITTING_MEDUSA_URL ?? process.env.EVERKNITTING_MEDUSA_URL;
  const key =
    env?.EVERKNITTING_PUBLISHABLE_KEY ??
    process.env.EVERKNITTING_PUBLISHABLE_KEY;
  const secret =
    env?.EVERKNITTING_DRAFT_TOKEN ?? process.env.EVERKNITTING_DRAFT_TOKEN;
  if (!origin || !key || (body && (!secret || secret.length < 32))) {
    console.warn("Everknitting shop configuration unavailable");
    throw Error("Shop not configured");
  }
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
  // Pages uses workerd. Never follow redirects with the storefront credentials.
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    path === "invoice" ? 45000 : 15000,
  );
  try {
    const response = await fetch(url.origin + "/store/everknitting/" + path, {
      method: body ? "POST" : "GET",
      headers,
      redirect: "manual",
      next: { revalidate: 0 },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (response.status >= 300 && response.status < 400)
      throw Error("Unexpected redirect");
    if (response.status >= 500 || response.status === 403)
      console.warn("Everknitting shop upstream status", response.status);
    return response;
  } catch (error) {
    console.warn(
      "Everknitting shop connection failed",
      error instanceof Error ? error.name : "unknown",
    );
    throw error;
  } finally {
    clearTimeout(timer);
  }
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
