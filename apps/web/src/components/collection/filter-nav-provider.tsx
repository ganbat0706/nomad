"use client";

import { createContext, useContext, useTransition, type ReactNode, type TransitionStartFunction } from "react";

interface FilterTransition {
  isPending: boolean;
  startTransition: TransitionStartFunction;
}

const FilterTransitionContext = createContext<FilterTransition | null>(null);

/**
 * Шүүлтүүрийн бүх удирдлага (хажуугийн багана, чип, эрэмбэ) нэг transition
 * хуваалцана — ингэснээр үр дүнгийн сүлжээ аль ч удирдлагаас шүүхэд бүдгэрнэ.
 * Provider-гүй газар (ж. хайлт) hook өөрийн локал transition ашиглана.
 */
export function FilterNavProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();
  return (
    <FilterTransitionContext.Provider value={{ isPending, startTransition }}>
      {children}
    </FilterTransitionContext.Provider>
  );
}

export function useFilterTransition(): FilterTransition | null {
  return useContext(FilterTransitionContext);
}
