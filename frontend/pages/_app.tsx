import type { AppProps } from "next/app";
import "@fontsource-variable/inter";
import "../portal.css";
import "../workspace.css";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
