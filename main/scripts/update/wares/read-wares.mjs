import { globSync } from "node:fs";
import path from "node:path";
import fs from "node:fs/promises";
import * as cheerio from "cheerio";

export async function readWares(siteDir) {
  console.log("Reading wares...");
  const pages = globSync(path.resolve(siteDir, "wares", "*", "index.html"));

  const wares = await Promise.all(
    pages.map(async (page) => {
      const dir = path.dirname(page);
      const name = path.basename(dir);
      const href = `/wares/${name}/`;

      const code = await fs.readFile(page);
      const ch = cheerio.load(code);
      const canonicalHref = ch('link[rel="canonical"]').attr("href");
      if (canonicalHref !== href) return null;

      return {
        name,
        href,
        public: !name.startsWith("_"),
      };
    })
  ).then((wares) => wares.filter(Boolean));

  console.log("Wares:", wares.length);
  return wares;
}
