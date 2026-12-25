/// <reference types="node" />
import { defineConfig } from "vitepress";
import { writeRedirects } from "./redirects";

const guides = [
  { text: "BobLib", link: "/boblib/" },
  { text: "BobSim", link: "/bobsim/section-reference" },
  { text: "BobDIL", link: "/bobdil/" },
  {
    text: "Resources",
    items: [
      { text: "Reference", items: [
        { text: "Vehicle parameters", link: "/#parameters" },
        { text: "Vehicle dynamics", link: "/reference/vehicle-dynamics" },
        { text: "Equation API", link: "/api/equations" },
        { text: "Source versions", link: "/reference/versions" },
        { text: "Changelog", link: "/#changelog" },
      ] },
      { text: "Examples", items: [
        { text: "Front unsprung mass", link: "/bobsim/parameter-sweep" },
        { text: "Steering and speed", link: "/bobsim/section-reference#sweep-the-steering-angle" },
        { text: "Measured response", link: "/#correlation" },
        { text: "Sine steer replay", link: "/#sine-steer" },
      ] },
      { text: "Sample reports (PDF)", items: [
        { text: "Ramp steer", link: "/steady_state_eval_report.pdf" },
        { text: "Transient response", link: "/transient_eval_report.pdf" },
        { text: "Yaw moment sweep", link: "/bobsim-yaw-sweep.pdf" },
      ] },
    ],
  },
];

export default defineConfig({
  title: "BobDyn",
  description: "Open-source vehicle dynamics software for Modelica modeling, simulation studies and driver-in-the-loop testing.",
  buildEnd: ({ outDir, site }) => writeRedirects(outDir, site.base),
  cleanUrls: true,
  sitemap: { hostname: "https://bobdyn.com" },
  appearance: true,
  srcExclude: ["public/**"],
  head: [["link", { rel: "icon", href: "/bobdyn.png" }]],
  markdown: {
    math: true,
    defaultHighlightLang: "txt",
    languageAlias: { modelica: "txt", mo: "txt" },
  },
  themeConfig: {
    logo: "/bobdyn.png",
    siteTitle: "BobDyn",
    outline: { level: 2, label: "Contents" },
    nav: guides,
    aside: "left",
    docFooter: { prev: false, next: false },
    socialLinks: [
      { icon: "github", link: "https://github.com/BobDyn", ariaLabel: "BobDyn on GitHub" },
      { icon: "gitlab", link: "https://gitlab.com/bobdyn", ariaLabel: "BobDyn on GitLab" },
      { icon: "codeberg", link: "https://codeberg.org/BobDyn", ariaLabel: "BobDyn on Codeberg" },
    ],
    footer: {
      copyright: "Copyright © 2026 BobDyn",
    },
    search: { provider: "local" },
  },
});
