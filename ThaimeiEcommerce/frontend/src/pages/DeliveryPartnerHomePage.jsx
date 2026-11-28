import { useCallback, useEffect, useState } from "react";
import { Bike, PackageCheck, RefreshCw } from "lucide-react";
import { api } from "../lib/api";
import { EmptyState, ErrorBanner, LoadingBlock } from "../components/StateBlocks";

export default function DeliveryPartnerHomePage({ session }) {
  const [orders, setOrders] = useState([]);
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await api.deliveryAvailableOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Available pickups could not load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  async function acceptOrder(order) {
    setError("");
    setNotice("");
    setAcceptingId(order.id);
    try {
      await api.acceptDeliveryOrder(order.id);
      setOrders((current) => current.filter((item) => String(item.id) !== String(order.id)));
      setMyDeliveries((current) => [{ ...order, status: "ASSIGNED" }, ...current.filter((item) => String(item.id) !== String(order.id))]);
      setNotice(`Order #${order.id} is now assigned to you.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order could not be accepted");
      await loadOrders();
    } finally {
      setAcceptingId(null);
    }
  }

  async function updateStatus(order, status) {
    setError("");
    setNotice("");
    setUpdatingId(order.id);
    try {
      await api.updateDeliveryOrderStatus(order.id, status);
      setMyDeliveries((current) => current.map((item) => String(item.id) === String(order.id) ? { ...item, status } : item));
      setNotice(`Order #${order.id} updated to ${status.replaceAll("_", " ")}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order status could not be updated");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <span className="pill">Delivery partner</span>
          <h1>Welcome, {session?.username || "delivery partner"}</h1>
          <p className="page-subtitle">Review packed orders and accept a pickup to start your delivery.</p>
        </div>
        <div className="delivery-page-actions">
          <Bike size={28} />
          <button className="icon-button" type="button" onClick={loadOrders} title="Refresh available pickups" disabled={loading}>
            <RefreshCw size={18} />
          </button>
        </div>
      </div>
      {error && <ErrorBanner message={error} />}
      {notice && <div className="banner success" role="status">{notice}</div>}
      <section className="pickup-panel" aria-labelledby="delivery-pickups-title">
        <div className="pickup-panel-heading">
          <div className="form-heading">
            <PackageCheck size={22} />
            <div>
              <h2 id="delivery-pickups-title">Available pickups</h2>
              <p>Packed orders waiting for a delivery partner.</p>
            </div>
          </div>
          <span className="pickup-count">{orders.length} available</span>
        </div>
        {loading ? <LoadingBlock label="Loading available pickups" /> : !orders.length ? (
          <EmptyState title="No pickups available" text="New packed orders will show up here." />
        ) : (
          <div className="pickup-list">
            {orders.map((order) => {
              const isAccepting = String(acceptingId) === String(order.id);
              return (
                <article className="pickup-card" key={order.id}>
                  <div className="pickup-card-main">
                    <div className="pickup-card-title">
                      <strong>Order #{order.id}</strong>
                      <span className="status status-packed">{String(order.status || "PACKED").replaceAll("_", " ")}</span>
                    </div>
                    <span className="pickup-store">{order.storeName || "Store pickup"}</span>
                    <span className="pickup-items">{order.itemCount ?? 0} {Number(order.itemCount) === 1 ? "item" : "items"}</span>
                  </div>
                  <div className="pickup-card-action">
                    <strong>Rs. {Number(order.deliveryFee || 0).toFixed(2)} fee</strong>
                    <button className="button compact" type="button" onClick={() => acceptOrder(order)} disabled={isAccepting || !order.id}>
                      {isAccepting ? "Accepting…" : "Accept pickup"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <section className="pickup-panel" aria-labelledby="delivery-active-title">
        <div className="pickup-panel-heading">
          <div className="form-heading">
            <PackageCheck size={22} />
            <div>
              <h2 id="delivery-active-title">My deliveries</h2>
              <p>Advance each order through the delivery statuses.</p>
            </div>
          </div>
          <span className="pickup-count">{myDeliveries.length} assigned</span>
        </div>
        {!myDeliveries.length ? (
          <EmptyState title="No assigned deliveries" text="Orders you accept will appear here." />
        ) : (
          <div className="pickup-list">
            {myDeliveries.map((order) => {
              const nextStatus = order.status === "ASSIGNED" ? "OUT_FOR_DELIVERY" : order.status === "OUT_FOR_DELIVERY" ? "DELIVERED" : null;
              const isUpdating = String(updatingId) === String(order.id);
              return (
                <article className="pickup-card" key={order.id}>
                  <div className="pickup-card-main">
                    <div className="pickup-card-title">
                      <strong>Order #{order.id}</strong>
                      <span className="status">{String(order.status).replaceAll("_", " ")}</span>
                    </div>
                    <span className="pickup-store">{order.storeName || "Store pickup"}</span>
                  </div>
                  <div className="pickup-card-action">
                    {nextStatus ? (
                      <button className="button compact" type="button" onClick={() => updateStatus(order, nextStatus)} disabled={isUpdating}>
                        {isUpdating ? "Updating…" : `Mark ${nextStatus.replaceAll("_", " ").toLowerCase()}`}
                      </button>
                    ) : <strong>Delivery complete</strong>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
