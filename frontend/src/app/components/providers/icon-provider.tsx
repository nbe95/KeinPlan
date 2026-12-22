"use client";

import { ReactNode } from "react";
import { IconContext } from "react-icons";

export const IconContextProvider = ({ children }: { children: ReactNode }) => {
  return (
    <IconContext.Provider value={{ style: { verticalAlign: "" } }}>{children}</IconContext.Provider>
  );
};
