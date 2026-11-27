"use client";

import { createContext, useContext, useState } from "react";

type Ctx = {
  t: Date;
  setT: (d: Date) => void;
};

const defaultT = new Date(2026, 10, 25, 21, 0, 0); // 9:00 PM NY
const SimTimeContext = createContext<Ctx>({ t: defaultT, setT: () => {} });

export function SimTimeProvider({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState<Date>(defaultT);
  return <SimTimeContext.Provider value={{ t, setT }}>{children}</SimTimeContext.Provider>;
}

export function useSimTime() {
  return useContext(SimTimeContext).t;
}

export function useSetSimTime() {
  return useContext(SimTimeContext).setT;
}
