import type { ReactNode } from "react";
import { Providers } from "../providers";

// Store product controls need cart state; label and catalog pages do not.
export default function ShopLayout({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>;
}
