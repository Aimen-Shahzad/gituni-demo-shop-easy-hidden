import type { ReactNode } from "react";

export const metadata = {
  title: "ShopEasy",
  description: "Feature-modular Next.js e-commerce demo for GitUni",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav aria-label="Primary navigation">
            <a href="/">Home</a> | <a href="/products">Products</a> |{" "}
            <a href="/cart">Cart</a> | <a href="/checkout">Checkout</a> |{" "}
            <a href="/orders">Orders</a>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
