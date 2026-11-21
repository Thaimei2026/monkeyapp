import { Bike, ClipboardCheck } from "lucide-react";

export default function DeliveryPartnerHomePage({ session }) {
  return (
    <main className="page narrow">
      <div className="page-heading">
        <div>
          <span className="pill">Delivery partner</span>
          <h1>Welcome, {session?.username || "delivery partner"}</h1>
          <p className="page-subtitle">Your delivery partner account is ready.</p>
        </div>
        <Bike size={30} />
      </div>
      <section className="empty-state">
        <ClipboardCheck size={28} />
        <h2>You’re signed in</h2>
        <p>There are no delivery task screens available yet.</p>
      </section>
    </main>
  );
}
