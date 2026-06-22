"use client";

import { useState } from "react";
import { CookiesProvider } from "react-cookie";

const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;

export const CookieProvider = ({ children }: { children: React.ReactNode }) => {
  const [inOneYear] = useState<Date>(() => new Date(Date.now() + ONE_YEAR_MS));
  return (
    <CookiesProvider defaultSetOptions={{ path: "/", expires: inOneYear }}>
      {children}
    </CookiesProvider>
  );
};
