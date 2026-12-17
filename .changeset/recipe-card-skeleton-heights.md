---
"@sverg84/kkds-react": patch
---

`RecipeCardSkeleton` now matches `RecipeCard`'s height, so a list no longer jumps when recipes load. Each placeholder sits in the line box of the text it stands in for (title 28px, badges 22px, description 2 × 20px, metadata 20px), and the header includes the allergen badge row. At 1280px a card was 455px against the real card's 501px; it's now 501px, and it matches at 375px (469) and 768px (476) as well.
