import React from "react";
import { GlassNavbar } from "./glass-navbar";
import { SiteFooter } from "./site-footer";

interface StorefrontShellProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export const StorefrontShell: React.FC<StorefrontShellProps> = ({
  children,
  hideFooter = false,
}) => {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#020617] text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full bg-indigo-600/12 blur-[130px]" />
        <div className="absolute top-1/2 right-0 h-80 w-80 rounded-full bg-fuchsia-600/8 blur-[120px]" />
      </div>
      <GlassNavbar />
      <div className="relative flex-1">{children}</div>
      {!hideFooter && <SiteFooter />}
    </div>
  );
};
