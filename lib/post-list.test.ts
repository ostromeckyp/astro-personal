import { describe, expect, it } from "vitest";
import { blogSearch, filterPosts, parseBlogState } from "./post-list";
import type { PostSummary } from "./posts";

const post = (slug: string, category: PostSummary["category"]) => ({ slug, category }) as PostSummary;
const slugs = (list: PostSummary[]) => list.map((p) => p.slug);

describe("filterPosts", () => {
  const posts = [
    post("ai", "Artificial Intelligence"),
    post("web1", "Web Development"),
    post("web2", "Web Development"),
    post("web3", "Web Development"),
  ];

  it("leaves the newest post out of All, since it is featured", () => {
    expect(slugs(filterPosts(posts, "all"))).toEqual(["web1", "web2", "web3"]);
  });

  it("keeps the featured post in its own topic", () => {
    expect(slugs(filterPosts(posts, "Artificial Intelligence"))).toEqual(["ai"]);
  });

  it("lists every post of a topic", () => {
    expect(slugs(filterPosts(posts, "Web Development"))).toEqual(["web1", "web2", "web3"]);
  });

  it("handles no posts", () => {
    expect(filterPosts([], "all")).toEqual([]);
  });
});

describe("blog state in the URL", () => {
  it("defaults to all posts in a grid", () => {
    expect(parseBlogState("")).toEqual({ topic: "all", view: "grid" });
  });

  it("round-trips a chosen topic and view", () => {
    const state = { topic: "Artificial Intelligence", view: "list" } as const;
    expect(parseBlogState(blogSearch(state))).toEqual(state);
  });

  it("keeps default URLs clean", () => {
    expect(blogSearch({ topic: "all", view: "grid" })).toBe("");
  });

  it("accepts every category as a topic", () => {
    expect(parseBlogState("?topic=Apps").topic).toBe("Apps");
  });

  it("ignores unknown values", () => {
    expect(parseBlogState("?topic=nope&view=table")).toEqual({ topic: "all", view: "grid" });
  });
});
