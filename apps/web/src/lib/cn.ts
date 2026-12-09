import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind класс нэгтгэгч — давхардсан utility-г зөв дарж бичнэ */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
