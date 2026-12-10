// Inlined into index.html at build time (as `<style>` and `<script type="module">`) by the `inline` plugin in
// `vite.config.ts`. A module script is deferred: it runs once the prerendered HTML is parsed, so the DOM is ready here.
// The seeds first: a build may replace them with the saved theme (the `lab` plugin of vite.config.ts)
import "./styles/seeds.css";
import "./style.css";
import { hydrate } from "./hydration/index.ts";

hydrate();
