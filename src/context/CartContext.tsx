import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image?: string | null;
  author?: string | null;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];

  addToCart: (book: Omit<CartItem, "quantity">) => void;

  removeFromCart: (id: string) => void;

  increaseQuantity: (id: string) => void;

  decreaseQuantity: (id: string) => void;

  clearCart: () => void;

  totalItems: number;

  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load cart from localStorage after the page loads
useEffect(() => {
  if (typeof window === "undefined") return;

  const stored = localStorage.getItem("bookbarn-cart");

  if (stored) {
    try {
      setCart(JSON.parse(stored));
    } catch {
      setCart([]);
    }
  }
}, []);


// Save whenever cart changes
useEffect(() => {
  if (typeof window === "undefined") return;

  localStorage.setItem(
    "bookbarn-cart",
    JSON.stringify(cart)
  );
}, [cart]);

  const addToCart = (book: Omit<CartItem, "quantity">) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === book.id
      );

      if (existing) {
        return prev.map((item) =>
          item.id === book.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          ...book,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const increaseQuantity = (id: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (id: string) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalItems = useMemo(() => {
    return cart.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [cart]);

  const totalPrice = useMemo(() => {
  return (cart ?? []).reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );
}, [cart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}