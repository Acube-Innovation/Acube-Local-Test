import { cp, mkdir, rename } from "node:fs/promises";

const target = new URL("../my_custom_app/public/portal/", import.meta.url);
await mkdir(target, { recursive: true });
// Publish hashed chunks before switching the page to the new build.
await cp("out/_next", new URL("_next", target), { recursive: true });
await cp("out/association.html", new URL("association.tmp", target));
await rename(
  new URL("association.tmp", target),
  new URL("association.html", target)
);
