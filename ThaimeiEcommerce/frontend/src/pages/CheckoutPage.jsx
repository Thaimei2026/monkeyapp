import { Link, useLocation } from "react-router-dom";
import PaymentCheckout from "../components/PaymentCheckout";

export default function CheckoutPage() {
  const location = useLocation();
  const checkoutSession = location.state?.checkoutSession;

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <span className="pill">Checkout</span>
          <h1>Secure checkout</h1>
          <p className="page-subtitle">Review your payment and complete your order.</p>
        </div>
      </div>
      {checkoutSession ? (
        <section className="summary-panel checkout-page-panel">
          <PaymentCheckout
            clientSecret={checkoutSession.clientSecret}
            intentId={checkoutSession.paymentId}
            amountLabel={checkoutSession.amountLabel}
          />
        </section>
      ) : (
        <section className="summary-panel">
          <h2>Checkout session unavailable</h2>
          <p>Please start checkout again from a product or your cart.</p>
          <Link className="button" to="/products">Browse products</Link>
        </section>
      )}
    </main>
  );
}
