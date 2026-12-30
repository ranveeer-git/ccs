import { hydrateRoot } from "react-dom/client";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/manrope/wght.css";
import "./styles.css";
import { App } from "./App";
hydrateRoot(
  document.getElementById("root")!,
  <App {...JSON.parse(document.getElementById("props")!.textContent!)} />,
);
