import { CartView } from "@/features/cart/components/CartView";
import { PaymentForm } from "@/features/payments/components/PaymentForm";

export default function CheckoutPage() {
  return (
    <section>
      <h1>Checkout</h1>
      <CartView />
      <PaymentForm />
    </section>
  );
}
