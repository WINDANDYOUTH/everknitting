"use server";

import { submissionSchema } from "@/lib/shop";
import { medusaRequest } from "@/lib/shop-server";

export async function submitOrder(input: unknown) {
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return { error: "invalid" } as const;
  const { website, ...order } = parsed.data;
  if (website) return { error: "invalid" } as const;
  try {
    const response = await medusaRequest("drafts", order);
    if (response.status === 422) return { error: "unavailable" } as const;
    if (response.status === 429) return { error: "rateLimit" } as const;
    if (response.status === 409) return { error: "conflict" } as const;
    if (response.ok) {
      const { reference } = await response.json();
      if (typeof reference === "string" && /^EK-\d+$/.test(reference))
        return { reference } as const;
    }
  } catch {
    // Allow a safe retry with the same submission key even after an ambiguous timeout.
  }
  return { error: "offline" } as const;
}
