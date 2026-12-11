import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  // @ts-expect-error: installed in a Remix app.
} from "@remix-run/react";
import type { ReactNode } from "react";
// @ts-expect-error: `app/nonce.ts` from the previous step.
import { useNonce } from "./nonce";

export function Layout({ children }: { children: ReactNode }) {
  const nonce = useNonce();

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
