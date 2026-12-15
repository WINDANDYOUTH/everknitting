// Use optimized site assets only for exact matches. Merchant uploads keep their own URLs.
const localImages = [
  "luxury-cashmere-crewneck-sweater",
  "wool-blend",
  "womens-knitwear",
  "custom-development",
];
export function shopImage(src: string) {
  const name = localImages.find(
    (file) => src === "https://everknitting.com/products/" + file + ".png",
  );
  return name ? "/knitwear/" + name + ".webp" : src;
}
