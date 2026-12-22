"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type PlatformRestaurant = {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  gstNumber?: string;
  frequency: "monthly" | "annual";
  amount: number;
  accessEnabled: boolean;
  permissions: string[];
  createdAt: string;
};
type Charge = { id: string; restaurantId: string; amount: number; paidAmount: number; frequency: string; dueDate: string; status: "due" | "partial" | "paid" };
type Payment = { id: string; restaurantId: string; chargeId: string; amount: number; method: string; reference: string; receivedAt: string };
type AdminData = { restaurants: PlatformRestaurant[]; charges: Charge[]; payments: Payment[]; metrics: { restaurants: number; authorized: number; monthlyRevenue: number; outstanding: number } };

const permissions = ["orders", "kitchen", "menu", "tables", "customers", "team", "payments", "reviews", "settings"];
const emptyRestaurant = { name: "", ownerName: "", email: "", phone: "", address: "", gstNumber: "", frequency: "monthly" as "monthly" | "annual", amount: "", accessEnabled: false };

function money(amount: number) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function PlatformAdminPanel({ onNotice }: { onNotice: (message: string) => void }) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState("rjha892000roshan@gmail.com");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<AdminData | null>(null);
  const [busy, setBusy] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyRestaurant);
  const [showPayment, setShowPayment] = useState<Charge | null>(null);
  const [paymentForm, setPaymentForm] = useState({ amount: "", method: "Bank transfer", reference: "" });

  const loadData = useCallback(async () => {
    const response = await fetch("/api/platform-admin", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load platform records.");
    setData(result);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/platform-admin/login", { cache: "no-store" })
      .then((response) => response.json())
      .then(async (result) => {
        if (cancelled) return;
        setAuthenticated(result.authenticated === true);
        if (result.authenticated) {
          try { await loadData(); } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Could not load platform records."); }
        }
      })
      .catch(() => { if (!cancelled) { setAuthenticated(false); setError("Could not check the admin session."); } });
    return () => { cancelled = true; };
  }, [loadData]);

  const restaurantNames = useMemo(() => new Map(data?.restaurants.map((restaurant) => [restaurant.id, restaurant.name]) ?? []), [data]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthBusy(true);
    setError("");
    try {
      const response = await fetch("/api/platform-admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      setAuthenticated(true);
      setPassword("");
      await loadData();
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Could not sign in.");
    } finally { setAuthBusy(false); }
  }

  async function signOut() {
    await fetch("/api/platform-admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setData(null);
    setPassword("");
  }

  async function createRestaurant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/platform-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restaurant", ...form, amount: Number(form.amount), permissions: form.accessEnabled ? permissions : [] }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not add restaurant.");
      setShowCreate(false);
      setForm(emptyRestaurant);
      await loadData();
      onNotice("Restaurant and initial billing charge saved to MongoDB.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not add restaurant.");
    } finally { setBusy(false); }
  }

  async function setAccess(restaurant: PlatformRestaurant) {
    setBusy(true);
    setError("");
    try {
      const accessEnabled = !restaurant.accessEnabled;
      const response = await fetch("/api/platform-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "access", restaurantId: restaurant.id, accessEnabled, permissions: accessEnabled ? permissions : [] }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update restaurant access.");
      await loadData();
    } catch (accessError) {
      setError(accessError instanceof Error ? accessError.message : "Could not update restaurant access.");
    } finally { setBusy(false); }
  }

  async function createNextCharge(restaurant: PlatformRestaurant) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/platform-admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "charge", restaurantId: restaurant.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create the next charge.");
      await loadData();
      onNotice("Next subscription charge created.");
    } catch (chargeError) {
      setError(chargeError instanceof Error ? chargeError.message : "Could not create the next charge.");
    } finally { setBusy(false); }
  }

  async function recordPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!showPayment) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/platform-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "payment", chargeId: showPayment.id, amount: Number(paymentForm.amount), method: paymentForm.method, reference: paymentForm.reference }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not record payment.");
      setShowPayment(null);
      setPaymentForm({ amount: "", method: "Bank transfer", reference: "" });
      await loadData();
      onNotice("Manual payment recorded.");
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Could not record payment.");
    } finally { setBusy(false); }
  }

  if (authenticated === null) return <section className="panel admin-gate-panel"><span className="guest-section-eyebrow">PLATFORM ADMIN</span><p>Checking admin session…</p></section>;

  if (!authenticated) return <section className="panel admin-gate-panel"><span className="guest-section-eyebrow">RESTRICTED ACCESS</span><h2>Platform admin sign in</h2><p>Only the configured platform administrator can add restaurants, grant access, or record subscription payments.</p><form className="admin-login-form" onSubmit={signIn}><label>Admin email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>{error && <p className="admin-error" role="alert">{error}</p>}<button className="primary-button" disabled={authBusy}>{authBusy ? "Signing in…" : "Sign in"}</button></form></section>;

  return <div className="platform-admin-content">
    <div className="platform-admin-toolbar"><p>Restaurant onboarding, access authorization, and manual subscription records.</p><div><button className="secondary-button compact-button" onClick={signOut}>Sign out</button><button className="primary-button compact-button" onClick={() => { setError(""); setShowCreate(true); }}><span>＋</span> Add restaurant</button></div></div>
    {error && <p className="admin-error admin-global-error" role="alert">{error}</p>}
    <section className="section-cards admin-metrics">
      <article className="panel section-card"><p>Restaurants</p><strong>{data?.metrics.restaurants ?? "—"}</strong><small>Stored in MongoDB</small></article>
      <article className="panel section-card"><p>Access authorized</p><strong>{data?.metrics.authorized ?? "—"}</strong><small>Active platform permissions</small></article>
      <article className="panel section-card"><p>Payments received this month</p><strong>{money(data?.metrics.monthlyRevenue ?? 0)}</strong><small>Manually recorded payments</small></article>
      <article className="panel section-card"><p>Outstanding charges</p><strong>{money(data?.metrics.outstanding ?? 0)}</strong><small>Due and partial invoices</small></article>
    </section>

    <section className="panel full-panel details-panel admin-list-panel"><div className="panel-header"><div><h2>Restaurants</h2><p>Owner contacts, plan details, and platform permissions.</p></div></div>
      {!data?.restaurants.length ? <div className="empty-state"><strong>No platform restaurants added</strong><p>Add a restaurant to create its business and billing record.</p></div> : <div className="platform-restaurant-list">{data.restaurants.map((restaurant) => <article className="platform-restaurant-row" key={restaurant.id}><span className="guest-avatar">{restaurant.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><div className="platform-restaurant-main"><strong>{restaurant.name}</strong><small>Owner: {restaurant.ownerName} · {restaurant.email} · {restaurant.phone}</small><small>{restaurant.address}{restaurant.gstNumber ? ` · GST ${restaurant.gstNumber}` : ""}</small><small>{restaurant.frequency === "annual" ? "Annual" : "Monthly"} plan · {money(restaurant.amount)} · {restaurant.permissions.length} permissions</small></div><div className="admin-restaurant-actions"><button className={`access-toggle ${restaurant.accessEnabled ? "access-enabled" : "access-disabled"}`} disabled={busy} onClick={() => setAccess(restaurant)}>{restaurant.accessEnabled ? "Authorized · revoke" : "Access disabled · grant"}</button>{restaurant.amount > 0 && <button className="secondary-button compact-button" disabled={busy} onClick={() => createNextCharge(restaurant)}>Next charge</button>}</div></article>)}</div>}
    </section>

    <section className="panel full-panel details-panel admin-list-panel"><div className="panel-header"><div><h2>Subscription charges</h2><p>Manual billing ledger. Record payment only after checking your bank or payment provider.</p></div></div>
      {!data?.charges.length ? <div className="empty-state"><strong>No charges yet</strong><p>New restaurants with a plan fee get an initial charge here.</p></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Restaurant</th><th>Plan</th><th>Charge</th><th>Paid</th><th>Status</th><th>Due</th><th /></tr></thead><tbody>{data.charges.map((charge) => <tr key={charge.id}><td>{restaurantNames.get(charge.restaurantId) ?? "Restaurant"}</td><td>{charge.frequency}</td><td>{money(charge.amount)}</td><td>{money(charge.paidAmount)}</td><td><span className={`billing-status billing-${charge.status}`}>{charge.status}</span></td><td>{new Date(charge.dueDate).toLocaleDateString()}</td><td>{charge.status !== "paid" && <button className="text-link" onClick={() => { setShowPayment(charge); setPaymentForm({ amount: String(Math.max(0, charge.amount - charge.paidAmount)), method: "Bank transfer", reference: "" }); }}>Record payment</button>}</td></tr>)}</tbody></table></div>}
    </section>

    <section className="panel full-panel details-panel admin-list-panel"><div className="panel-header"><div><h2>Payment history</h2><p>Receipt reference and payment method for every manual payment.</p></div></div>
      {!data?.payments.length ? <div className="empty-state"><strong>No payments recorded</strong><p>Payments added against charges will appear here.</p></div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Restaurant</th><th>Received</th><th>Amount</th><th>Method</th><th>Reference</th></tr></thead><tbody>{data.payments.map((payment) => <tr key={payment.id}><td>{restaurantNames.get(payment.restaurantId) ?? "Restaurant"}</td><td>{new Date(payment.receivedAt).toLocaleString()}</td><td>{money(payment.amount)}</td><td>{payment.method}</td><td>{payment.reference || "—"}</td></tr>)}</tbody></table></div>}
    </section>

    {showCreate && <div className="guest-modal-backdrop"><section className="admin-form-modal" role="dialog" aria-modal="true" aria-labelledby="new-platform-restaurant-heading"><button className="guest-modal-close" onClick={() => setShowCreate(false)} aria-label="Close"><span>×</span></button><span className="guest-section-eyebrow">PLATFORM ONBOARDING</span><h2 id="new-platform-restaurant-heading">Add restaurant</h2><p>Save the restaurant and owner details, set a subscription charge, and grant permissions.</p><form onSubmit={createRestaurant}><div className="admin-form-grid"><label>Restaurant name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label><label>Owner full name<input value={form.ownerName} onChange={(event) => setForm({ ...form, ownerName: event.target.value })} required /></label><label>Owner email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label><label>Owner phone<input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required /></label><label className="admin-form-wide">Full restaurant address<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} required /></label><label>GST / tax id (optional)<input value={form.gstNumber} onChange={(event) => setForm({ ...form, gstNumber: event.target.value })} /></label><label>Billing frequency<select value={form.frequency} onChange={(event) => setForm({ ...form, frequency: event.target.value as "monthly" | "annual" })}><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label><label>Plan charge (₹)<input type="number" min="0" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} required /></label></div><label className="admin-access-check"><input type="checkbox" checked={form.accessEnabled} onChange={(event) => setForm({ ...form, accessEnabled: event.target.checked })} /><span><strong>Grant full website access now</strong><small>Enables all restaurant workspace modules. Leave off until onboarding is approved.</small></span></label>{error && <p className="admin-error" role="alert">{error}</p>}<button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save restaurant"}</button></form></section></div>}

    {showPayment && <div className="guest-modal-backdrop"><section className="admin-form-modal admin-payment-modal" role="dialog" aria-modal="true" aria-labelledby="record-payment-heading"><button className="guest-modal-close" onClick={() => setShowPayment(null)} aria-label="Close"><span>×</span></button><span className="guest-section-eyebrow">MANUAL PAYMENT RECORD</span><h2 id="record-payment-heading">Record payment</h2><p>Record funds received outside this app. This does not collect money.</p><form onSubmit={recordPayment}><label>Amount received (₹)<input type="number" min="0.01" max={showPayment.amount - showPayment.paidAmount} step="0.01" value={paymentForm.amount} onChange={(event) => setPaymentForm({ ...paymentForm, amount: event.target.value })} required /></label><label>Payment method<select value={paymentForm.method} onChange={(event) => setPaymentForm({ ...paymentForm, method: event.target.value })}><option>Bank transfer</option><option>UPI</option><option>Cash</option><option>Card</option><option>Other</option></select></label><label>Bank / UPI reference<input value={paymentForm.reference} onChange={(event) => setPaymentForm({ ...paymentForm, reference: event.target.value })} /></label>{error && <p className="admin-error" role="alert">{error}</p>}<button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save payment record"}</button></form></section></div>}
  </div>;
}
