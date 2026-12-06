import { StorefrontShell } from "@/components/layout/storefront-shell";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
