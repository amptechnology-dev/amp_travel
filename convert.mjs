// চালানোর নিয়ম: node convert.mjs <template-folder> <app/(foxico)-folder>
import fs from "node:fs";
import path from "node:path";
import { transformSync } from "esbuild";

const [, , TPL, OUT] = process.argv;
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

const IMPORTS = {
  "@/components/ui/button": "./Button",
  "@/components/TravelSections": "./TravelSections",
  "@/components/CardOverlay": "./CardOverlay",
  "@/components/ActivitiesShowcase": "./ActivitiesShowcase",
  "@/components/GalleryShowcase": "./GalleryShowcase",
  "@/components/HotelsShowcase": "./HotelsShowcase",
  "@/lib/destination-details": "../lib/destination-details",
  "@/lib/destinations": "../lib/destinations",
};

function toJs(file, loader, client) {
  let code = transformSync(read(file), { loader, jsx: "preserve", charset: "utf8" }).code;
  code = code.replace(/\r\n/g, "\n").replace('"use strict";\n', "");
  for (const [from, to] of Object.entries(IMPORTS)) code = code.split(from).join(to);
  return client ? '"use client";\n' + code : code;
}

const S = path.join(TPL, "src");
for (const n of ["SiteHeader", "TravelSections", "ActivitiesShowcase", "GalleryShowcase", "HotelsShowcase"])
  write(path.join(OUT, "components", n + ".jsx"), toJs(path.join(S, "components", n + ".tsx"), "tsx", true));
for (const n of ["destinations", "destination-details"])
  write(path.join(OUT, "lib", n + ".js"), toJs(path.join(S, "lib", n + ".ts"), "ts", false));

// CardOverlay: TanStack Link -> next/link
write(path.join(OUT, "components", "CardOverlay.jsx"),
  toJs(path.join(S, "components", "CardOverlay.tsx"), "tsx", true)
    .replace('import { Link } from "@tanstack/react-router";', 'import Link from "next/link";')
    .replace('<Link to="/destination/$id" params={{ id: destination.id }} className="card-more">',
             '<Link href={`/destination/${destination.id}`} className="card-more">'));

// Home (routes/index.tsx)
write(path.join(OUT, "components", "DestinationExplorer.jsx"),
  toJs(path.join(S, "routes", "index.tsx"), "tsx", true)
    .replace('import { createFileRoute } from "@tanstack/react-router";\n', "")
    .replace('"@/components/ui/dialog"', '"./Dialog"')
    .replace(/export const Route = createFileRoute\("\/"\)\(\{[\s\S]*?\n\}\);\n/, "")
    .replace("function DestinationExplorer()", "export default function DestinationExplorer()")
    .replace("inert={index !== activeIndex}", 'inert={index !== activeIndex ? "" : undefined}'));

// Destination page (routes/destination.$id.tsx)
write(path.join(OUT, "components", "DestinationPage.jsx"),
  toJs(path.join(S, "routes", "destination.$id.tsx"), "tsx", true)
    .replace('import { createFileRoute, Link } from "@tanstack/react-router";', 'import Link from "next/link";')
    .replace(/export const Route = createFileRoute\("\/destination\/\$id"\)\(\{[\s\S]*?\n\}\);\n/, "")
    .replace("function DestinationPage() {\n  const { id } = Route.useParams();", "export default function DestinationPage({ id }) {")
    .replaceAll('<Link to="/" className', '<Link href="/" className'));

// CSS: Tailwind এর অংশ বাদ
let css = read(path.join(S, "styles.css")).replace(/\r\n/g, "\n");
css = css.slice(css.indexOf(":root {"));
css = css.slice(0, css.indexOf("@layer base {")) + css.slice(css.indexOf(".travel-shell {"));
write(path.join(OUT, "foxico.css"), css);
console.log("✅ হয়ে গেছে");