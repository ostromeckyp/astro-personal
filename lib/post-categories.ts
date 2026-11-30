/** Blog categories, in filter order. Kept apart from `posts.ts` so client code can import it without `node:fs`. */
export const POST_CATEGORIES = ["Web Development", "Apps", "Industry News", "Artificial Intelligence"] as const;
export type PostCategory = (typeof POST_CATEGORIES)[number];
