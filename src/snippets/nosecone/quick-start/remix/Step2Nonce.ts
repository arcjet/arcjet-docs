import { createContext, useContext } from "react";

// Holds the nonce for the current request while the server renders the page
export const NonceContext = createContext<string | undefined>(undefined);

export function useNonce() {
  return useContext(NonceContext);
}
