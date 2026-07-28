import { useCallback, useEffect, useState } from "react";

export type CartLine = { bookId: string; title: string; price: number; cover: string | null; qty: number };

const KEY = "tbb.cart.v1";

function read(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as CartLine[];
  } catch {
    return [];
  }
}

/**
 * Local cart store. Persisted to the browser today; the same interface is what a
 * future server-side cart / checkout flow will consume, so no UI change is needed
 * when payments go live.
 */
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => setLines(read()), []);

  const persist = useCallback((next: CartLine[]) => {
    setLines(next);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("tbb-cart"));
  }, []);

  useEffect(() => {
    const sync = () => setLines(read());
    window.addEventListener("tbb-cart", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("tbb-cart", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((n, l) => n + l.qty * l.price, 0),
    add: (line: Omit<CartLine, "qty">, qty = 1) => {
      const current = read();
      const existing = current.find((l) => l.bookId === line.bookId);
      persist(
        existing
          ? current.map((l) => (l.bookId === line.bookId ? { ...l, qty: l.qty + qty } : l))
          : [...current, { ...line, qty }],
      );
    },
    setQty: (bookId: string, qty: number) =>
      persist(read().map((l) => (l.bookId === bookId ? { ...l, qty: Math.max(1, qty) } : l))),
    remove: (bookId: string) => persist(read().filter((l) => l.bookId !== bookId)),
    clear: () => persist([]),
  };
}
