export function primaryColor(color: string) {
  return (color || "").split(/[-/+]/)[0].trim().replace(/^Browen$/i, "Brown").replace(/^Nevy blue$/i, "Navy Blue");
}

export function shortProductName(p: { name: string; color: string; category: string }): string {
  const color = primaryColor(p.color);
  let type = "Piece";
  const nameLower = p.name.toLowerCase();
  const categoryLower = p.category.toLowerCase();

  if (categoryLower === "tshirt" || categoryLower === "polo" || categoryLower === "shirt" || categoryLower === "top") {
    if (categoryLower === "tshirt") {
      type = "Tee";
    } else if (categoryLower === "polo") {
      type = "Polo";
    } else if (categoryLower === "shirt") {
      type = "Shirt";
    } else {
      if (nameLower.includes("t-shirt") || nameLower.includes("tshirt") || nameLower.includes("tee")) {
        type = "Tee";
      } else if (nameLower.includes("polo")) {
        type = "Polo";
      } else if (nameLower.includes("shirt")) {
        type = "Shirt";
      } else {
        type = "Tee";
      }
    }
  } else if (categoryLower === "jeans" || categoryLower === "bottom") {
    type = "Jeans";
  } else if (categoryLower === "sneakers" || categoryLower === "shoes") {
    type = "Sneakers";
  }
  const result = color ? `${color} ${type}` : type;
  const capitalized = result.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  return capitalized.length > 20 ? capitalized.substring(0, 17) + "..." : capitalized;
}
