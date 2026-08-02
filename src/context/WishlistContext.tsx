import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

export interface WishlistItem {
  id: string;
  title: string;
  price: number;
  image?: string | null;
  author?: string | null;
}

interface WishlistContextType {
  wishlist: WishlistItem[];

  addToWishlist: (book: WishlistItem) => void;

  removeFromWishlist: (id: string) => void;

  isInWishlist: (id: string) => boolean;

  clearWishlist: () => void;

  totalWishlistItems: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    if (typeof window === "undefined") return [];

    const stored = localStorage.getItem("bookbarn-wishlist");

    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [];
      }
    }

    return [];
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "bookbarn-wishlist",
        JSON.stringify(wishlist)
      );
    }
  }, [wishlist]);

  const addToWishlist = (book: WishlistItem) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === book.id);

      if (exists) return prev;

      return [...prev, book];
    });
  };

  const removeFromWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const isInWishlist = (id: string) => {
    return wishlist.some((item) => item.id === id);
  };

  const clearWishlist = () => {
    setWishlist([]);
  };

  const totalWishlistItems = useMemo(() => {
    return wishlist.length;
  }, [wishlist]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        clearWishlist,
        totalWishlistItems,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}