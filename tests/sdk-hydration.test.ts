import { expect, test } from "@playwright/test";

/**
 * Astro emits its island runtime and each `client:*` directive script once per
 * page, into whichever island renders first. In MDX, every `slot="…"` child of
 * `SlotByFramework` is rendered before the component picks one, so on an SDK
 * route the first island can be in a slot that is thrown away. The page then
 * ships islands that never hydrate: `SelectableContent` renders nothing and the
 * SDK and theme switchers stop working.
 *
 * `SdkHydration` claims the scripts before the slots render. This test fails
 * for any SDK page that needs it and does not have it.
 */

const SITE = "https://docs.arcjet.com";
const ISLAND_RUNTIME = "customElements.define(`astro-island`";

test("every SDK page that has islands ships the scripts to hydrate them", async ({
  request,
}) => {
  const sitemap = await request.get("/sitemap-0.xml");
  expect(sitemap.status()).toBe(200);

  const paths = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => match[1].replace(SITE, ""))
    .filter((path) => path.startsWith("/sdk/"));
  expect(paths.length).toBeGreaterThan(0);

  const broken: string[] = [];
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const directives = new Set(
      [...html.matchAll(/<astro-island\b[^>]*\bclient="(\w+)"/g)].map(
        (match) => match[1],
      ),
    );
    if (directives.size === 0) continue;

    const missing = [...directives].filter(
      (directive) => !html.includes(`(self.Astro={})).${directive}=`),
    );
    if (!html.includes(ISLAND_RUNTIME)) missing.push("island runtime");
    if (missing.length > 0) broken.push(`${path} (${missing.join(", ")})`);
  }

  expect(
    broken,
    "add <SdkHydration /> before the first SlotByFramework",
  ).toEqual([]);
});
