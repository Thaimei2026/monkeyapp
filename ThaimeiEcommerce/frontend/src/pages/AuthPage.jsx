import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bike, LockKeyhole, ShieldCheck, Store, UserPlus } from "lucide-react";
import { api, landingPath } from "../lib/api";
import { ErrorBanner } from "../components/StateBlocks";

const authCopy = {
  login: {
    pill: "Customer access",
    title: "Welcome back",
    subtitle: "Sign in to browse products, manage your cart, and track orders.",
    heading: "Customer sign in",
    icon: LockKeyhole
  },
  signup: {
    pill: "Customer access",
    title: "Create your shopping account",
    subtitle: "Start a customer account for storefront, checkout, and profile flows.",
    heading: "Customer sign up",
    icon: UserPlus
  },
  admin: {
    pill: "Admin access",
    title: "Seeded admin access",
    subtitle: "Sign in with your configured admin account to manage users, sellers, stores, products, and orders.",
    heading: "Admin sign in",
    icon: ShieldCheck
  },
  seller: {
    pill: "Seller workspace",
    title: "Manage your stores",
    subtitle: "Use a seller account to register stores, publish products, and review inventory.",
    heading: "Seller sign in",
    icon: Store
  },
  "seller-signup": {
    pill: "Seller workspace",
    title: "Create your seller account",
    subtitle: "Create a seller account before registering stores and products.",
    heading: "Seller sign up",
    icon: UserPlus
  },
  delivery: {
    pill: "Delivery partner access",
    title: "Ready for your next delivery",
    subtitle: "Sign in to your Thaimei delivery partner account.",
    heading: "Delivery partner sign in",
    icon: Bike
  },
  "delivery-signup": {
    pill: "Delivery partner access",
    title: "Join the delivery team",
    subtitle: "Create a delivery partner account to get started.",
    heading: "Delivery partner sign up",
    icon: UserPlus
  }
};

export default function AuthPage({ mode, onSession }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const isSignup = mode === "signup";
  const isAdmin = mode === "admin";
  const isSeller = mode === "seller";
  const isSellerSignup = mode === "seller-signup";
  const isDelivery = mode === "delivery";
  const isDeliverySignup = mode === "delivery-signup";
  const isRegistration = isSignup || isSellerSignup || isDeliverySignup;
  const copy = authCopy[mode] || authCopy.login;
  const Icon = copy.icon;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      let session;
      if (isDeliverySignup) {
        session = await api.deliveryPartnerSignup(form.username, form.email, form.password, form.confirm);
      } else if (isDelivery) {
        session = await api.deliveryPartnerLogin(form.username, form.password);
      } else if (isSellerSignup) {
        session = await api.sellerSignup(form.username, form.email, form.password, form.confirm);
      } else if (isSignup) {
        session = await api.signup(form.username, form.email, form.password, form.confirm);
      } else if (isSeller) {
        session = await api.sellerLogin(form.username, form.password);
      } else if (isAdmin) {
        session = await api.adminLogin(form.username, form.password);
      } else {
        session = await api.login(form.username, form.password);
      }
      onSession(session);
      navigate(landingPath(session));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div>
          <span className="pill">{copy.pill}</span>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <Icon size={26} />
          <h2>{copy.heading}</h2>
          {error && <ErrorBanner message={error} />}
          <form onSubmit={submit}>
            <label>
              Username
              <input
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                minLength={3}
                required
              />
            </label>
            {isRegistration && (
              <label>
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </label>
            )}
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                minLength={6}
                required
              />
            </label>
            {isRegistration && (
              <label>
                Confirm password
                <input
                  type="password"
                  value={form.confirm}
                  onChange={(event) => setForm({ ...form, confirm: event.target.value })}
                  minLength={6}
                  required
                />
              </label>
            )}
            <button className="button" disabled={busy} type="submit">
              {busy ? "Working..." : isRegistration ? "Create account" : "Sign in"}
            </button>
          </form>
          <div className="auth-links">
            {!isRegistration && !isAdmin && !isSeller && !isDelivery && <Link to="/signup">Create account</Link>}
            {isRegistration && <Link to={isDeliverySignup ? "/delivery-login" : isSellerSignup ? "/seller-login" : "/login"}>Use existing account</Link>}
            {!isAdmin && !isSeller && !isSellerSignup && !isDelivery && !isDeliverySignup && <Link to="/admin-login">Admin login</Link>}
            {!isSeller && !isSellerSignup && !isDelivery && !isDeliverySignup && <Link to="/seller-login">Seller login</Link>}
            {isSeller && <Link to="/seller-signup">Create seller account</Link>}
            {isDelivery && <Link to="/delivery-signup">Create delivery partner account</Link>}
            {!isDelivery && !isDeliverySignup && <Link to="/delivery-login">Delivery partner login</Link>}
            {(isDelivery || isDeliverySignup) && <Link to="/login">Customer login</Link>}
            {isAdmin && <Link to="/login">Customer login</Link>}
          </div>
          <Link className="button secondary auth-return" to="/">
            Return to main page
          </Link>
        </div>
      </section>
    </main>
  );
}
