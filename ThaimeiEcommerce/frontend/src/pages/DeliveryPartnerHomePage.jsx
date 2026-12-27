import { useCallback, useEffect, useState } from "react";
import { Bike, ClipboardList, ExternalLink, MapPin, PackageCheck, RefreshCw } from "lucide-react";
import { api } from "../lib/api";
import { EmptyState, ErrorBanner, LoadingBlock } from "../components/StateBlocks";

const orderId = (order) => order?.id ?? order?.Id;

export default function DeliveryPartnerHomePage({ session }) {
  const [orders, setOrders] = useState([]);
  const [availablePage, setAvailablePage] = useState(0);
  const [availablePageInfo, setAvailablePageInfo] = useState({ first: true, last: true, number: 0 });
  const [myDeliveries, setMyDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMyDeliveries, setLoadingMyDeliveries] = useState(false);
  const [showMyDeliveries, setShowMyDeliveries] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async (page = availablePage) => {
    setError("");
    setLoading(true);
    try {
      const data = await api.deliveryAvailableOrders(page, 20);
      setOrders(data.content);
      setAvailablePageInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Available pickups could not load");
    } finally {
      setLoading(false);
    }
  }, [availablePage]);

  useEffect(() => { loadOrders(availablePage); }, [availablePage, loadOrders]);

  async function acceptOrder(order) {
    const id = orderId(order);
    setError("");
    setNotice("");
    setAcceptingId(id);
    try {
      await api.acceptDeliveryOrder(id);
      setOrders((current) => current.filter((item) => String(orderId(item)) !== String(id)));
      setNotice(`Order #${id} is now assigned to you. Open accepted orders when you’re ready to view your pickup list.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order could not be accepted");
      await loadOrders();
    } finally {
      setAcceptingId(null);
    }
  }

  async function openMyDeliveries() {
    setError("");
    setShowMyDeliveries(true);
    setLoadingMyDeliveries(true);
    try {
      const data = await api.deliveryMyOrders();
      setMyDeliveries(Array.isArray(data) ? data.filter((order) => order.status !== "DELIVERED") : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Accepted orders could not load");
    } finally {
      setLoadingMyDeliveries(false);
    }
  }

  async function updateStatus(order, status) {
    const id = orderId(order);
    setError("");
    setNotice("");
    setUpdatingId(id);
    try {
      await api.updateDeliveryOrderStatus(id, status);
      setMyDeliveries((current) => status === "DELIVERED"
        ? current.filter((item) => String(orderId(item)) !== String(id))
        : current.map((item) => String(orderId(item)) === String(id) ? { ...item, status } : item));
      setNotice(`Order #${id} updated to ${status.replaceAll("_", " ")}.`);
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
          <p className="page-subtitle">Review packed orders and accept pickups. Open your accepted list when you’re ready to collect them.</p>
        </div>
        <div className="delivery-page-actions">
          <Bike size={28} />
          <button className="button secondary compact" type="button" onClick={openMyDeliveries} disabled={loadingMyDeliveries}>
            <ClipboardList size={16} />{loadingMyDeliveries ? "Loading…" : "Accepted orders"}
          </button>
          <button className="icon-button" type="button" onClick={loadOrders} title="Refresh available pickups" disabled={loading}>
            <RefreshCw size={18} />
          </button>
        </div>
      </div>
      {error && <ErrorBanner message={error} />}
      {notice && <div className="banner success" role="status">{notice}</div>}
      <section className="pickup-panel" aria-labelledby="delivery-pickups-title">
        <div className="pickup-panel-heading">
          <div className="form-heading"><PackageCheck size={22} /><div><h2 id="delivery-pickups-title">Available pickups</h2><p>Packed orders waiting for a delivery partner.</p></div></div>
          <span className="pickup-count">{orders.length} available</span>
        </div>
        {loading ? <LoadingBlock label="Loading available pickups" /> : !orders.length ? (
          <EmptyState title="No pickups available" text="New packed orders will show up here." />
        ) : (
          <div className="pickup-list">
            {orders.map((order) => {
              const id = orderId(order);
              const isAccepting = String(acceptingId) === String(id);
              return <article className="pickup-card" key={id}>
                <div className="pickup-card-main">
                  <div className="pickup-card-title"><strong>Order #{id}</strong><span className="status status-packed">{String(order.status || "PACKED").replaceAll("_", " ")}</span></div>
                  <span className="pickup-store">{order.storeName || "Store pickup"}</span>
                  {(order.city || order.pincode) && <span className="pickup-location"><MapPin size={15} aria-hidden="true" />{[order.city, order.pincode].filter(Boolean).join(" · ")}</span>}
                  <span className="pickup-items">{order.itemCount ?? 0} {Number(order.itemCount) === 1 ? "item" : "items"}</span>
                </div>
                <div className="pickup-card-action"><strong>Rs. {Number(order.deliveryFee || 0).toFixed(2)} fee</strong><button className="button compact" type="button" onClick={() => acceptOrder(order)} disabled={isAccepting || !id}>{isAccepting ? "Accepting…" : "Accept pickup"}</button></div>
              </article>;
            })}
          </div>
        )}
        {!loading && <div className="pager">
          <button className="button compact" type="button" onClick={() => setAvailablePage((page) => Math.max(0, page - 1))} disabled={availablePageInfo.first || loading}>Previous</button>
          <span>Page {availablePageInfo.number + 1}</span>
          <button className="button compact" type="button" onClick={() => setAvailablePage((page) => page + 1)} disabled={availablePageInfo.last || loading}>Next</button>
        </div>}
      </section>
      {showMyDeliveries && <section className="pickup-panel" aria-labelledby="delivery-active-title">
        <div className="pickup-panel-heading">
          <div className="form-heading"><ClipboardList size={22} /><div><h2 id="delivery-active-title">Accepted orders</h2><p>Your pickup list, including store addresses.</p></div></div>
          <span className="pickup-count">{myDeliveries.length} orders</span>
        </div>
        {loadingMyDeliveries ? <LoadingBlock label="Loading accepted orders" /> : !myDeliveries.length ? (
          <EmptyState title="No accepted orders yet" text="Orders you accept will appear here when you open this list." />
        ) : <div className="pickup-list">{myDeliveries.map((order) => {
          const id = orderId(order);
          const nextStatus = order.status === "ASSIGNED" ? "OUT_FOR_DELIVERY" : order.status === "OUT_FOR_DELIVERY" ? "DELIVERED" : null;
          const isUpdating = String(updatingId) === String(id);
          const hasCoordinates = order.latitude != null && order.longitude != null && Number.isFinite(Number(order.latitude)) && Number.isFinite(Number(order.longitude));
          const mapUrl = hasCoordinates ? `https://www.google.com/maps/search/?api=1&query=${order.latitude},${order.longitude}` : null;
          return <article className="pickup-card" key={id}>
            <div className="pickup-card-main">
              <div className="pickup-card-title"><strong>Order #{id}</strong><span className="status">{String(order.status).replaceAll("_", " ")}</span></div>
              <span className="pickup-store">{order.storeName || "Store pickup"}</span>
              {order.formattedAddress && <span className="pickup-location"><MapPin size={15} aria-hidden="true" />{order.formattedAddress}{order.landmark ? ` · Near ${order.landmark}` : ""}</span>}
              <span className="pickup-items">{order.itemCount ?? 0} {Number(order.itemCount) === 1 ? "item" : "items"} · Rs. {Number(order.fee || 0).toFixed(2)} fee</span>
            </div>
            <div className="pickup-card-action">
              {mapUrl && <a className="button secondary compact" href={mapUrl} target="_blank" rel="noreferrer"><ExternalLink size={15} />Open map</a>}
              {nextStatus ? <button className="button compact" type="button" onClick={() => updateStatus(order, nextStatus)} disabled={isUpdating}>{isUpdating ? "Updating…" : `Mark ${nextStatus.replaceAll("_", " ").toLowerCase()}`}</button> : <strong>Delivery complete</strong>}
            </div>
          </article>;
        })}</div>}
      </section>}
    </main>
  );
}
