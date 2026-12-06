import { StorefrontShell } from "@/components/layout/storefront-shell";

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
