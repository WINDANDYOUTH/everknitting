import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
function load(file, mocks = {}) {
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (id) => mocks[id] ?? require(id),
  });
  return exports;
}
const { locales } = load("i18n/config.ts");
const shop = load("lib/shop.ts", { "@/i18n/config": { locales } });
const product = {
  handle: "winter-knit",
  title: "Knit",
  images: [],
  reference_image: false,
  variants: [
    { id: "variant_m", title: "M" },
    { id: "variant_l", title: "L" },
  ],
};
const order = {
  name: "Customer",
  email: "customer@example.invalid",
  destination: "Paris, FR",
  notes: "",
  locale: "fr",
  website: "",
  submission_key: "47767dec-c60f-4073-b7f8-6c303fb59dd6",
  items: [{ variant_id: "variant_m", quantity: 15 }],
};

test("quantity changes merge only matching variants and respect limits", () => {
  const first = shop.addVariant([], product, "variant_m", 10);
  const both = shop.addVariant(first, product, "variant_l", 1);
  const more = shop.addVariant(both, product, "variant_m", 5);
  assert.equal(first[0].quantity, 10);
  assert.equal(more.length, 2);
  assert.equal(
    more.find((line) => line.variant_id === "variant_m").quantity,
    15,
  );
  for (const n of [0, 1.2, -1, 100000])
    assert.equal(shop.addVariant(first, product, "variant_m", n), null);
  assert.equal(shop.addVariant([], product, "variant_unknown", 1), null);
});
test("links stay unlisted and merchant uploads are not changed", () => {
  const { shopImage } = load("lib/collection.ts");
  for (const name of [
    "components/sections/Header.tsx",
    "app/[locale]/(website)/page.tsx",
    "components/sections/HeroSection.tsx",
  ]) {
    assert.doesNotMatch(
      readFileSync(name, "utf8"),
      /href="\/shop|ek-womens-cashmere-sweaters|<Collection/,
    );
  }
  const local = shopImage("https://everknitting.com/products/wool-blend.png");
  assert.equal(local, "/knitwear/wool-blend.webp");
  assert.ok(readFileSync("public" + local).byteLength > 0);
  const external = "https://uploads.example.invalid/products/wool-blend.png";
  assert.equal(shopImage(external), external);
});
test("saved carts still load with or without thumbnails", () => {
  const old = shop.addVariant([], product, "variant_m", 2);
  assert.equal(shop.cartSchema.parse(old)[0].quantity, 2);
  const image = "https://everknitting.com/products/wool-blend.png";
  const saved = shop.addVariant(
    old,
    { ...product, images: [image] },
    "variant_m",
    3,
  );
  const restored = shop.cartSchema.parse(JSON.parse(JSON.stringify(saved)));
  assert.equal(restored[0].image, image);
  assert.equal(restored[0].quantity, 5);
  assert.equal(
    shop.cartSchema.safeParse([{ ...restored[0], image: "file:///a" }]).success,
    false,
  );
});
test("all languages have a complete checkout and valid requests", () => {
  const expected = Object.keys(require("../messages/en.json").shop);
  for (const locale of locales) {
    assert.deepEqual(
      Object.keys(require("../messages/" + locale + ".json").shop),
      expected,
    );
    assert.equal(
      shop.submissionSchema.safeParse({ ...order, locale }).success,
      true,
    );
  }
});
test("untrusted prices, duplicate items and spam cannot reach Medusa", async () => {
  let calls = 0;
  const { submitOrder } = load("app/actions/submit-order.ts", {
    "@/lib/shop": shop,
    "@/lib/shop-server": {
      medusaRequest: () => {
        calls++;
      },
    },
  });
  for (const change of [
    { email: "bad" },
    { name: " " },
    { website: "bot" },
    { items: [] },
    { items: [...order.items, ...order.items] },
    { items: [{ ...order.items[0], price: 0 }] },
    { status: "paid" },
    { currency_code: "usd" },
  ])
    assert.equal((await submitOrder({ ...order, ...change })).error, "invalid");
  assert.equal(calls, 0);
});
test("only a Medusa draft reference confirms success", async () => {
  for (const [status, body, expected] of [
    [201, { reference: "EK-101" }, "EK-101"],
    [200, { reference: "EK-101" }, "EK-101"],
    [200, { reference: "arbitrary text" }, "offline"],
    [422, {}, "unavailable"],
    [429, {}, "rateLimit"],
    [409, {}, "conflict"],
    [500, { reference: "EK-123" }, "offline"],
  ]) {
    let payload;
    const { submitOrder } = load("app/actions/submit-order.ts", {
      "@/lib/shop": shop,
      "@/lib/shop-server": {
        medusaRequest: async (path, data) => {
          payload = { path, data };
          return Response.json(body, { status });
        },
      },
    });
    const result = await submitOrder(order);
    assert.equal(payload.path, "drafts");
    assert.equal(payload.data.submission_key, order.submission_key);
    assert.equal("website" in payload.data, false);
    assert.equal(result.reference ?? result.error, expected);
  }
});
