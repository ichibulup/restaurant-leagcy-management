"use client";

import React, { ReactNode, ReactElement } from "react";
import StoreProvider from "@/state/redux";

export const Provider = ({
  children
}: {
  children: ReactNode
}): ReactElement => {
  return <StoreProvider>{children}</StoreProvider>;
};

// export default Providers;
