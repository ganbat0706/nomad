"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export interface AccordionItem {
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
  className?: string;
}

/**
 * Хүртээмжтэй accordion. Товч бүр `aria-expanded` + `aria-controls`-тэй,
 * Сум дээш/доош, Home/End-ээр товчнуудын хооронд шилжинэ (WAI-ARIA загвар).
 */
export function Accordion({ items, className }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function focusAt(index: number) {
    const count = items.length;
    buttons.current[((index % count) + count) % count]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const map: Record<string, () => void> = {
      ArrowDown: () => focusAt(index + 1),
      ArrowUp: () => focusAt(index - 1),
      Home: () => focusAt(0),
      End: () => focusAt(items.length - 1),
    };
    const handler = map[event.key];
    if (handler) {
      event.preventDefault();
      handler();
    }
  }

  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-btn-${index}`;
        const panelId = `${baseId}-panel-${index}`;

        return (
          <div key={item.question}>
            <h3>
              <button
                ref={(el) => {
                  buttons.current[index] = el;
                }}
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                onKeyDown={(e) => onKeyDown(e, index)}
                className="flex w-full items-start justify-between gap-6 py-5 text-left transition-colors duration-300 hover:text-ink-soft"
              >
                <span className="text-base font-medium leading-snug md:text-lg">
                  {item.question}
                </span>
                <Plus
                  aria-hidden
                  className={cn(
                    "mt-1 size-5 shrink-0 transition-transform duration-500 ease-[var(--ease-out-soft)]",
                    isOpen && "rotate-45",
                  )}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pb-6 pr-10 text-sm leading-relaxed text-muted md:text-base"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
