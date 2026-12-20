import { useEffect, useMemo, useState } from "react";
import { MapPin, Navigation, Power, RefreshCw, Search, Store } from "lucide-react";
import { divIcon } from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { api } from "../lib/api";
import { EmptyState, ErrorBanner, LoadingBlock } from "../components/StateBlocks";
import SellerSectionNav from "../components/SellerSectionNav";
import { useExclusiveFeedback } from "../components/StateBlocks";

const businessTypes = ["RETAIL", "INDIVIDUAL"];
const initialStoreForm = {
  storeName: "", businessType: "RETAIL", addressLine: "", landmark: "", city: "", state: "", pincode: "", latitude: "", longitude: ""
};

function label(value = "") { return String(value || "").replaceAll("_", " "); }
function storeId(store) { return store?.storeId ?? store?.id; }
function storeName(store) { return store?.storeName || store?.name || `Store #${storeId(store) || "-"}`; }
function message(err, fallback) { return err instanceof Error ? err.message : fallback; }

function MapClickHandler({ onSelect }) {
  useMapEvents({ click: ({ latlng }) => onSelect(latlng.lat, latlng.lng) });
  return null;
}

function MapCenter({ position }) {
  const map = useMap();
  useEffect(() => { if (position) map.setView(position, Math.max(map.getZoom(), 14)); }, [map, position]);
  return null;
}

export default function SellerDashboardPage() {
  const [stores, setStores] = useState([]);
  const [storeForm, setStoreForm] = useState(initialStoreForm);
  const [loading, setLoading] = useState(true);
  const [busyStore, setBusyStore] = useState(false);
  const [busyLocationId, setBusyLocationId] = useState(null);
  const [busyStoreStatusId, setBusyStoreStatusId] = useState(null);
  const [locationLookupBusy, setLocationLookupBusy] = useState(false);
  const [error, setError, notice, setNotice] = useExclusiveFeedback();

  useEffect(() => { loadStores(); }, []);

  async function loadStores() {
    setError(""); setLoading(true);
    try {
      const data = await api.sellerStores();
      setStores(Array.isArray(data) ? data : []);
    } catch (err) { setError(message(err, "Seller stores could not load")); }
    finally { setLoading(false); }
  }

  function updateStoreForm(key, value) { setStoreForm((current) => ({ ...current, [key]: value })); }

  function readPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error("Location is not supported by this browser."));
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
        (geoError) => reject(new Error(geoError.code === 1 ? "Allow location access, or enter an address manually." : "Your location could not be read. Try again or enter an address manually.")),
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
      );
    });
  }

  async function setCoordinates(latitude, longitude) {
    updateStoreForm("latitude", String(latitude)); updateStoreForm("longitude", String(longitude));
    setLocationLookupBusy(true);
    try {
      const result = await api.reverseGeocode(latitude, longitude);
      updateStoreForm("addressLine", result?.formattedAdress || result?.formattedAddress || "");
      updateStoreForm("city", result?.city || ""); updateStoreForm("state", result?.state || "");
      updateStoreForm("pincode", result?.pincode || "");
    } catch (err) { setError(`${message(err, "Address lookup failed")}. You can fill in the address fields manually.`); }
    finally { setLocationLookupBusy(false); }
  }

  const mapPosition = useMemo(() => {
    const latitude = Number(storeForm.latitude); const longitude = Number(storeForm.longitude);
    return storeForm.latitude !== "" && storeForm.longitude !== "" && Number.isFinite(latitude) && Number.isFinite(longitude)
      ? [latitude, longitude]
      : null;
  }, [storeForm.latitude, storeForm.longitude]);
  const markerIcon = useMemo(() => divIcon({ className: "seller-map-marker", html: '<span></span>', iconSize: [26, 36], iconAnchor: [13, 34] }), []);

  async function useCurrentLocation() {
    setError(""); setNotice("");
    try { const position = await readPosition(); await setCoordinates(position.latitude, position.longitude); }
    catch (err) { setError(message(err, "Could not use your current location")); }
  }

  async function createStore(event) {
    event.preventDefault(); setError(""); setNotice(""); setBusyStore(true);
    try {
      await api.createSellerStore({ ...storeForm, latitude: storeForm.latitude === "" ? null : Number(storeForm.latitude), longitude: storeForm.longitude === "" ? null : Number(storeForm.longitude) });
      setStoreForm(initialStoreForm); setNotice("Store registered."); await loadStores();
    } catch (err) { setError(message(err, "Store could not be created")); }
    finally { setBusyStore(false); }
  }

  async function toggleStoreOpenState(store) {
    const id = storeId(store); const currentStatus = store.openCloseStore || "CLOSED"; const nextStatus = currentStatus === "OPEN" ? "CLOSED" : "OPEN";
    setError(""); setNotice(""); setBusyStoreStatusId(id);
    try {
      await api.openSellerStore(id, nextStatus);
      setStores((current) => current.map((item) => (String(storeId(item)) === String(id) ? { ...item, openCloseStore: nextStatus } : item)));
      setNotice(`${storeName(store)} is now ${label(nextStatus).toLowerCase()}.`);
    } catch (err) { setError(message(err, "Store status could not be updated")); }
    finally { setBusyStoreStatusId(null); }
  }

  async function updateExistingLocation(store) {
    const id = storeId(store); setError(""); setNotice(""); setBusyLocationId(id);
    try {
      const position = await readPosition();
      const addressResult = await api.reverseGeocode(position.latitude, position.longitude);
      const formattedAddress = addressResult?.formattedAddress || addressResult?.formattedAdress || "";
      const currentAddress = String(store.formattedAddress || "").split(",").map((part) => part.trim());
      const addressParts = formattedAddress ? formattedAddress.split(",").map((part) => part.trim()) : currentAddress;
      const city = addressResult?.city || addressParts.at(-3) || "";
      const state = addressResult?.state || addressParts.at(-2) || "";
      const pincode = String(addressResult?.pincode || addressParts.at(-1) || "").match(/\b\d{6}\b/)?.[0] || "";
      const addressLine = formattedAddress || addressParts.slice(0, -3).join(", ");
      if (!addressLine || !city || !state || !pincode) {
        throw new Error("The location lookup didn’t return a complete address. Update this store’s address manually before moving its location.");
      }
      await api.updateSellerStoreLocation(id, {
        addressLine,
        landmark: store.landmark || "",
        city,
        state,
        pincode,
        latitude: position.latitude,
        longitude: position.longitude
      });
      setStores((current) => current.map((item) => String(storeId(item)) === String(id) ? { ...item, formattedAddress } : item));
      setNotice(`Map position updated for ${storeName(store)}.`);
    } catch (err) { setError(message(err, "Store location could not be updated")); }
    finally { setBusyLocationId(null); }
  }

  const address = (store) => store.formattedAddress || [store.addressLine, store.city, store.state, store.pincode].filter(Boolean).join(", ");

  return (
    <main className="page seller-page">
      <div className="page-heading"><div><span className="pill">Seller</span><h1>Store management</h1><p className="page-subtitle">Register stores, set their address, and control whether they are open for orders.</p></div><button className="icon-button" type="button" onClick={loadStores} title="Refresh stores"><RefreshCw size={18} /></button></div>
      <SellerSectionNav />
      {error && <ErrorBanner message={error} />}{notice && <div className="banner success">{notice}</div>}{loading && <LoadingBlock label="Loading seller stores" />}
      {!loading && <div className="seller-page-content">
        <details className="seller-disclosure seller-store-disclosure">
          <summary><div className="form-heading seller-form-heading"><Store size={22} /><div><h2>Register a store</h2><p>Choose a map position, use your location, or enter an address.</p></div></div><span className="seller-disclosure-cta">Add store</span></summary>
            <form className="profile-form seller-form seller-store-form" onSubmit={createStore}>
            <label>Store name<input value={storeForm.storeName} onChange={(event) => updateStoreForm("storeName", event.target.value)} required /></label>
            <label>Business type<select value={storeForm.businessType} onChange={(event) => updateStoreForm("businessType", event.target.value)} required>{businessTypes.map((type) => <option key={type} value={type}>{label(type)}</option>)}</select></label>
            <section className="seller-location-tools" aria-label="Choose store location">
              <div><strong>Set map position</strong><p>Click the map or drag the pin. The address fields will be filled from the selected position.</p></div>
              <div className="seller-location-actions">
                <button className="button secondary" type="button" onClick={useCurrentLocation}><Navigation size={17} />Use current location</button>
              </div>
              <div className="seller-map-frame">
                <MapContainer center={mapPosition || [20.5937, 78.9629]} zoom={mapPosition ? 14 : 5} scrollWheelZoom className="seller-location-map">
                  <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <MapClickHandler onSelect={setCoordinates} />
                  <MapCenter position={mapPosition} />
                  {mapPosition && <Marker position={mapPosition} icon={markerIcon} draggable eventHandlers={{ dragend: (event) => { const point = event.target.getLatLng(); setCoordinates(point.lat, point.lng); } }} />}
                </MapContainer>
                <p className="seller-map-status">{locationLookupBusy ? "Looking up the selected address…" : mapPosition ? `Selected: ${Number(mapPosition[0]).toFixed(6)}, ${Number(mapPosition[1]).toFixed(6)}` : "Click the map to place a pin."}</p>
              </div>
              <p className="seller-location-help">For a manually typed address, leave latitude and longitude blank. Registration will ask the backend to geocode that address.</p>
            </section>
            <label>Address line<input value={storeForm.addressLine} onChange={(event) => updateStoreForm("addressLine", event.target.value)} required /></label>
            <label>Landmark (optional)<input value={storeForm.landmark} onChange={(event) => updateStoreForm("landmark", event.target.value)} /></label>
            <label>City<input value={storeForm.city} onChange={(event) => updateStoreForm("city", event.target.value)} required /></label>
            <label>State<input value={storeForm.state} onChange={(event) => updateStoreForm("state", event.target.value)} required /></label>
            <label>PIN code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={storeForm.pincode} onChange={(event) => updateStoreForm("pincode", event.target.value)} required /></label>
            <button className="button seller-form-submit" type="submit" disabled={busyStore}><Store size={18} />{busyStore ? "Saving..." : "Save store"}</button>
          </form>
        </details>
        <section className="table-wrap seller-store-list-panel"><div className="table-title"><div className="form-heading seller-form-heading"><Store size={22} /><div><h2>Your stores</h2><p>{stores.length} {stores.length === 1 ? "store" : "stores"}</p></div></div></div>
          {!stores.length ? <EmptyState title="No stores yet" text="Your registered stores will appear here." /> : <div className="store-manage-list">{stores.map((store) => { const id = storeId(store); const status = store.openCloseStore || "CLOSED"; const nextStatus = status === "OPEN" ? "CLOSED" : "OPEN"; return <article className="store-manage-row" key={id}><div className="store-manage-copy"><strong>{storeName(store)}</strong><small>Store #{id}</small>{address(store) && <small>{address(store)}</small>}</div><div className="seller-store-actions"><span className={`status status-${String(status).toLowerCase()}`}>{label(status)}</span><button className="button secondary compact" type="button" disabled={String(busyLocationId) === String(id)} onClick={() => updateExistingLocation(store)}><Navigation size={15} />{String(busyLocationId) === String(id) ? "Updating..." : "Use current location"}</button><button className="button compact" type="button" disabled={String(busyStoreStatusId) === String(id)} onClick={() => toggleStoreOpenState(store)} title={`Mark store ${nextStatus.toLowerCase()}`}><Power size={16} />{String(busyStoreStatusId) === String(id) ? "Saving..." : `Set ${label(nextStatus).toLowerCase()}`}</button></div></article>; })}</div>}
        </section>
      </div>}
    </main>
  );
}
