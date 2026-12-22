"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import PlatformAdminPanel from "./platform-admin-panel";
import {
  initialRestaurants,
  menuCategoryNames,
  readRestaurantSetups,
  saveRestaurantSetups,
  type MenuCategory,
  type MenuItem,
  type RestaurantSetup,
} from "./restaurant-data";

type IconName =
  | "grid"
  | "receipt"
  | "chef"
  | "menu"
  | "table"
  | "users"
  | "wallet"
  | "star"
  | "settings"
  | "help"
  | "search"
  | "bell"
  | "chevron"
  | "chevronDown"
  | "plus"
  | "arrow"
  | "clock"
  | "check"
  | "more"
  | "calendar"
  | "spark"
  | "download"
  | "qr"
  | "close"
  | "trend"
  | "external"
  | "layers"
  | "store"
  | "logout"
  | "filter";

function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
  };
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    receipt: <><path d="M5 3.8 7 5l2-1.2L11 5l2-1.2L15 5l2-1.2 2 1.2v16l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2L7 21l-2-1.2z" /><path d="M9 10h6M9 14h6" /></>,
    chef: <><path d="M6 20h12l-1-8H7z" /><path d="M6.5 12a3.5 3.5 0 0 1-.2-7A4.2 4.2 0 0 1 14 4a3.5 3.5 0 1 1 3.7 5.8" /><path d="M9 15h.01M12 15h.01M15 15h.01" /></>,
    menu: <><path d="M5 4v7a3 3 0 0 0 6 0V4M8 4v16M17 4v16M17 4c2.8 2.4 2.8 6.6 0 9" /></>,
    table: <><rect x="4" y="8" width="16" height="7" rx="2" /><path d="M7 15v5M17 15v5M12 8V5M9 5h6" /></>,
    users: <><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" /><circle cx="10" cy="8" r="3.3" /><path d="M17 4.8a3.3 3.3 0 0 1 0 6.4M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2.5" /><path d="M3 9h18M16 14h2M6 5V3h11" /></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.1 1.9-1.4-.5a7.6 7.6 0 0 1-1.4.8l-.3 1.5h-2.2l-.3-1.5a7.5 7.5 0 0 1-1.5-.8l-1.3.5L10 16l1.1-.9a6 6 0 0 1 0-1.7L10 12.5l1.1-1.9 1.4.5a7.4 7.4 0 0 1 1.4-.8l.3-1.5h2.2l.3 1.5a7.6 7.6 0 0 1 1.4.8l1.4-.5 1.1 1.9-1.1.9c.1.5.1 1.1-.1 1.6Z" transform="translate(-2 -1)" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.6 1.3c-.9 1.1-2.2 1.3-2.2 3M12 17h.01" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    chevronDown: <path d="m7 10 5 5 5-5" />,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.1L12 19l-1.9-5.9L4 11l6.1-2.2z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 20h16" /></>,
    qr: <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-6v-2" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    trend: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
    external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    store: <><path d="M4 10v10h16V10M3 4h18l1 5a3 3 0 0 1-5 2 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2z" /><path d="M9 20v-5h6v5" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    filter: <><path d="M4 7h16M7 12h10M10 17h4" /><circle cx="8" cy="7" r="1.5" fill="currentColor" /><circle cx="15" cy="12" r="1.5" fill="currentColor" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

type Order = {
  id: string;
  guest: string;
  table: string;
  items: string;
  total: number;
  time: string;
  status: "Placed" | "Preparing" | "Ready" | "Served";
  initials: string;
};

type StoredCustomer = { id: string; name: string; phone: string; visitCount: number; lastVisitAt: string };
type StoredOrder = { id: string; customerName: string; phone: string; table: string; total: number; paymentStatus: string; orderStatus: string; createdAt: string; items: { name: string; quantity: number }[] };
type TableAlert = { id: string; table: string; createdAt: string };
type GuestReview = { id: string; table: string; rating: number; message: string; createdAt: string };

const configuredAppOrigin = (() => {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!configuredUrl) return "";
  try {
    const parsedUrl = new URL(configuredUrl);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:" ? parsedUrl.origin : "";
  } catch {
    return "";
  }
})();

const navGroups: { label: string; items: { label: string; icon: string; badge?: string }[] }[] = [
  { label: "WORKSPACE", items: [{ label: "Overview", icon: "grid" }, { label: "Orders", icon: "receipt" }, { label: "Kitchen display", icon: "chef" }, { label: "Menu", icon: "menu" }, { label: "Tables & QR", icon: "table" }] },
  { label: "MANAGEMENT", items: [{ label: "Customers", icon: "users" }, { label: "Team", icon: "users" }, { label: "Payments", icon: "wallet" }, { label: "Reviews", icon: "star" }] },
];

const pageDescriptions: Record<string, string> = {
  Overview: "Here’s what’s happening at your restaurant today.",
  Orders: "Keep every order moving, from the first tap to the last bite.",
  "Kitchen display": "Everything your kitchen needs, right when it needs it.",
  Menu: "Your menu, looking good and always up to date.",
  "Tables & QR": "A seat for everyone. A QR code for every table.",
  Customers: "Get to know the people who make your place special.",
  Team: "Great service starts with a great team.",
  Payments: "The little details that add up to a great day.",
  Reviews: "Kind words, honest feedback, and your next five-star moment.",
  "Restaurant settings": "Make Savor feel like your restaurant.",
  "Platform admin": "Your restaurant group, at a glance.",
};

const sectionCards: Record<string, { icon: IconName; title: string; subtitle: string; metric: string }[]> = {
  Customers: [
    { icon: "users", title: "Total guests", subtitle: "People who have dined with you", metric: "2,486" },
    { icon: "trend", title: "Returning guests", subtitle: "Guests who came back this month", metric: "68%" },
    { icon: "star", title: "Guest satisfaction", subtitle: "Average experience rating", metric: "4.9" },
  ],
  Team: [
    { icon: "users", title: "Team members", subtitle: "No staff records saved", metric: "0" },
    { icon: "clock", title: "Hours this week", subtitle: "No shift records saved", metric: "—" },
    { icon: "check", title: "Shift coverage", subtitle: "No schedule saved", metric: "—" },
  ],
  Payments: [
    { icon: "wallet", title: "Today's revenue", subtitle: "Verified payments only", metric: "₹0.00" },
    { icon: "receipt", title: "Average check", subtitle: "Recorded orders only", metric: "₹0.00" },
    { icon: "trend", title: "Tips collected", subtitle: "No verified tip records", metric: "—" },
  ],
  Reviews: [
    { icon: "star", title: "Average rating", subtitle: "No guest reviews saved", metric: "—" },
    { icon: "users", title: "Reviews", subtitle: "No guest reviews saved", metric: "0" },
    { icon: "clock", title: "Need a reply", subtitle: "No guest reviews saved", metric: "0" },
  ],
};

function money(value: number) {
  return `₹${value.toFixed(2)}`;
}

function toDashboardOrder(order: StoredOrder): Order {
  const createdAt = new Date(order.createdAt);
  const minutes = Math.max(0, Math.floor((Date.now() - createdAt.getTime()) / 60000));
  const time = minutes < 1 ? "just now" : minutes < 60 ? `${minutes} min ago` : `${Math.floor(minutes / 60)} hr ago`;
  const rawStatus = order.orderStatus.toLowerCase();
  const status: Order["status"] = rawStatus === "ready" ? "Ready" : rawStatus === "served" ? "Served" : rawStatus === "preparing" ? "Preparing" : "Placed";
  const itemCount = order.items.reduce((count, item) => count + item.quantity, 0);
  const itemNames = order.items.map((item) => item.name).join(", ");
  return {
    id: `#${order.id.slice(-6).toUpperCase()}`,
    guest: order.customerName,
    table: `Table ${order.table}`,
    items: `${itemCount} item${itemCount === 1 ? "" : "s"} · ${itemNames}`,
    total: order.total,
    time,
    status,
    initials: order.customerName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
  };
}

function buildOrderPeriod(orders: StoredOrder[], range: string) {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);
  const previousStart = new Date(now);
  const previousEnd = new Date(now);
  const monthRange = range.toLowerCase().includes("month");
  if (range === "This week" || range === "Last week") {
    const mondayOffset = (now.getDay() + 6) % 7;
    start.setDate(now.getDate() - mondayOffset - (range === "Last week" ? 7 : 0));
    start.setHours(0, 0, 0, 0);
    end.setTime(start.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
    previousStart.setTime(start.getTime() - 7 * 24 * 60 * 60 * 1000);
    previousEnd.setTime(start.getTime() - 1);
  } else if (range === "This month") {
    start.setDate(1); start.setHours(0, 0, 0, 0);
    previousStart.setMonth(start.getMonth() - 1, 1); previousStart.setHours(0, 0, 0, 0);
    previousEnd.setTime(start.getTime() - 1);
  } else {
    start.setDate(1); start.setHours(0, 0, 0, 0); start.setMonth(start.getMonth() - 1);
    end.setTime(new Date(now.getFullYear(), now.getMonth(), 1).getTime() - 1);
    previousStart.setDate(1); previousStart.setHours(0, 0, 0, 0); previousStart.setMonth(start.getMonth() - 1);
    previousEnd.setTime(start.getTime() - 1);
  }
  const current = orders.filter((order) => { const date = new Date(order.createdAt); return date >= start && date <= end; });
  const previous = orders.filter((order) => { const date = new Date(order.createdAt); return date >= previousStart && date <= previousEnd; });
  const total = current.reduce((sum, order) => sum + order.total, 0);
  const previousTotal = previous.reduce((sum, order) => sum + order.total, 0);
  const change = previousTotal > 0 ? `${total >= previousTotal ? "+" : ""}${((total - previousTotal) / previousTotal * 100).toFixed(1)}%` : "—";
  const buckets = Array.from({ length: 7 }, () => 0);
  const labels = monthRange ? ["1", "5", "10", "15", "20", "25", "30"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  for (const order of current) {
    const date = new Date(order.createdAt);
    const dayIndex = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    const index = monthRange ? Math.min(6, Math.floor((date.getDate() - 1) / 5)) : Math.min(6, Math.max(0, dayIndex));
    if (index >= 0) buckets[index] += order.total;
  }
  const max = Math.max(...buckets);
  const points = buckets.map((value, index) => `${Math.round(index / 6 * 640)} ${Math.round(145 - (max > 0 ? value / max * 118 : 0))}`);
  const line = `M${points.join(" L")}`;
  const fill = `${line} L640 160 L0 160Z`;
  const maxIndex = buckets.indexOf(max);
  return { total, count: current.length, previousTotal, change, comparison: previousTotal ? "vs. previous period" : "No previous-period data", labels, line, fill, pointX: Math.round(maxIndex / 6 * 640), pointY: Math.round(145 - (max > 0 ? max / max * 118 : 0)), tooltipAmount: max > 0 ? money(max) : "—", tooltipDate: labels[maxIndex], max, hasOrders: current.length > 0 };
}

export default function Home() {
  const [activePage, setActivePage] = useState("Overview");
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState("All orders");
  const [revenueRange, setRevenueRange] = useState("This week");
  const [revenueRangeOpen, setRevenueRangeOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [restaurantSwitcherOpen, setRestaurantSwitcherOpen] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showMenuItemModal, setShowMenuItemModal] = useState(false);
  const [newMenuName, setNewMenuName] = useState("");
  const [newMenuCategories, setNewMenuCategories] = useState<MenuCategory[]>([...menuCategoryNames]);
  const [newMenuItem, setNewMenuItem] = useState({ name: "", description: "", price: "", category: "Mains" as MenuCategory, emoji: "🍽️" });
  const [restaurants, setRestaurants] = useState(initialRestaurants);
  const [restaurantSetupLoaded, setRestaurantSetupLoaded] = useState(false);
  const [activeRestaurantId, setActiveRestaurantId] = useState(initialRestaurants[0].id);
  const [qrModal, setQrModal] = useState<string | null>(null);
  const [storedCustomers, setStoredCustomers] = useState<StoredCustomer[]>([]);
  const [storedOrders, setStoredOrders] = useState<StoredOrder[]>([]);
  const [tableAlerts, setTableAlerts] = useState<TableAlert[]>([]);
  const [customerLoadError, setCustomerLoadError] = useState("");
  const [restaurantEmail, setRestaurantEmail] = useState("hello@bloomandbirch.com");
  const [restaurantPhone, setRestaurantPhone] = useState("+1 (555) 012-3456");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [appOrigin, setAppOrigin] = useState(configuredAppOrigin ?? "");
  const qrCodeRefs = useRef<Record<string, SVGSVGElement | null>>({});

  useEffect(() => {
    const browserOrigin = window.location.origin;
    const browserHostname = window.location.hostname.toLowerCase();
    const isLoopback = browserHostname === "localhost" || browserHostname === "127.0.0.1" || browserHostname === "[::1]";
    setAppOrigin(isLoopback && configuredAppOrigin ? configuredAppOrigin : browserOrigin);
  }, []);
  useEffect(() => {
    const savedRestaurants = readRestaurantSetups();
    const requestedRestaurant = new URLSearchParams(window.location.search).get("restaurant");
    setRestaurants(savedRestaurants);
    setActiveRestaurantId(
      savedRestaurants.some((restaurant) => restaurant.id === requestedRestaurant)
        ? requestedRestaurant!
        : savedRestaurants[0].id,
    );
    setRestaurantSetupLoaded(true);
  }, []);
  useEffect(() => {
    if (restaurantSetupLoaded) saveRestaurantSetups(restaurants);
  }, [restaurantSetupLoaded, restaurants]);
  useEffect(() => {
    if (!["Overview", "Orders", "Kitchen display", "Customers", "Payments"].includes(activePage)) return;
    let cancelled = false;
    const load = () => fetch(`/api/customers?restaurant=${encodeURIComponent(activeRestaurantId)}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load restaurant data.");
        if (!cancelled) { setStoredCustomers(result.customers); setStoredOrders(result.orders); setOrders(result.orders.map(toDashboardOrder)); setTableAlerts(result.alerts ?? []); setCustomerLoadError(""); }
      })
      .catch((error) => { if (!cancelled) setCustomerLoadError(error instanceof Error ? error.message : "Could not load restaurant data."); });
    load();
    const refresh = window.setInterval(load, 5000);
    return () => { cancelled = true; window.clearInterval(refresh); };
  }, [activePage, activeRestaurantId]);
  useEffect(() => {
    if (activePage !== "Restaurant settings") return;
    let cancelled = false;
    fetch(`/api/restaurant-settings?restaurant=${encodeURIComponent(activeRestaurantId)}`)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load restaurant settings.");
        if (!cancelled) { setRestaurantEmail(result.email); setRestaurantPhone(result.phone); }
      })
      .catch((error) => { if (!cancelled) setNotice(error instanceof Error ? error.message : "Could not load restaurant settings."); });
    return () => { cancelled = true; };
  }, [activePage, activeRestaurantId]);

  const activeRestaurant =
    restaurants.find((restaurant) => restaurant.id === activeRestaurantId) ?? restaurants[0];
  const qrUsesLocalhost = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(appOrigin);

  function updateActiveRestaurant(update: (restaurant: RestaurantSetup) => RestaurantSetup) {
    setRestaurants((current) =>
      current.map((restaurant) =>
        restaurant.id === activeRestaurantId ? update(restaurant) : restaurant,
      ),
    );
  }

  function addMenuCollection() {
    const name = newMenuName.trim();
    if (!name) {
      setNotice("Enter a name for this menu.");
      return;
    }
    if (newMenuCategories.length === 0) {
      setNotice("Choose at least one menu category.");
      return;
    }
    if (activeRestaurant.menus.some((menu) => menu.name.toLowerCase() === name.toLowerCase())) {
      setNotice("A menu with that name already exists.");
      return;
    }

    updateActiveRestaurant((restaurant) => ({
      ...restaurant,
      menus: [
        ...restaurant.menus,
        { id: `menu-${Date.now()}`, name, categories: newMenuCategories },
      ],
    }));
    setShowMenuModal(false);
    setNewMenuName("");
    setNewMenuCategories([...menuCategoryNames]);
    setNotice(`${name} menu added for ${activeRestaurant.name}.`);
  }

  function removeMenuCollection(menuId: string) {
    const menu = activeRestaurant.menus.find((item) => item.id === menuId);
    if (!menu) return;
    updateActiveRestaurant((restaurant) => ({
      ...restaurant,
      menus: restaurant.menus.filter((item) => item.id !== menuId),
    }));
    setNotice(`${menu.name} menu removed from ${activeRestaurant.name}.`);
  }

  function addMenuItem() {
    const name = newMenuItem.name.trim();
    const price = Number(newMenuItem.price);
    if (!name || !newMenuItem.description.trim() || !Number.isFinite(price) || price <= 0) {
      setNotice("Enter a food name, description, and valid price.");
      return;
    }
    const item: MenuItem = {
      id: Date.now(),
      name,
      description: newMenuItem.description.trim(),
      price,
      category: newMenuItem.category,
      emoji: newMenuItem.emoji || "🍽️",
    };
    updateActiveRestaurant((restaurant) => ({ ...restaurant, items: [...(restaurant.items ?? []), item] }));
    setShowMenuItemModal(false);
    setNewMenuItem({ name: "", description: "", price: "", category: "Mains", emoji: "🍽️" });
    setNotice(`${name} added to ${activeRestaurant.name}'s menu.`);
  }

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesFilter = orderFilter === "All orders" || order.status === orderFilter;
      const matchesSearch = !query || `${order.id} ${order.guest} ${order.table} ${order.items}`.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [orders, orderFilter, search]);

  async function advanceOrder(orderId: string) {
    const order = orders.find((current) => current.id === orderId);
    if (!order) return;
    const nextStatus: Order["status"] =
      order.status === "Placed" ? "Preparing" : order.status === "Preparing" ? "Ready" : order.status === "Ready" ? "Served" : "Served";
    const storedOrder = storedOrders.find((current) => `#${current.id.slice(-6).toUpperCase()}` === orderId);
    if (!storedOrder) return;
    try {
      const response = await fetch("/api/customers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: storedOrder.id, status: nextStatus.toLowerCase() }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update order status.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update order status.");
      window.setTimeout(() => setNotice(""), 3000);
      return;
    }
    setOrders((current) =>
      current.map((order) => {
        if (order.id !== orderId) return order;
        return { ...order, status: nextStatus };
      }),
    );
    setStoredOrders((current) => current.map((item) => item.id === storedOrder.id ? { ...item, orderStatus: nextStatus.toLowerCase() } : item));
    setNotice(`${order.id} marked ${nextStatus.toLowerCase()}.`);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function visitPage(page: string) {
    setActivePage(page);
    setMobileNavOpen(false);
  }

  async function saveRestaurantSettings() {
    if (settingsSaving) return;
    setSettingsSaving(true);
    try {
      const response = await fetch("/api/restaurant-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId: activeRestaurantId, email: restaurantEmail, phone: restaurantPhone }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save restaurant settings.");
      setNotice("Restaurant email and phone saved permanently.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save restaurant settings.");
    } finally {
      setSettingsSaving(false);
    }
  }

  function downloadQrCode(tableNumber: string) {
    const qrCode = qrCodeRefs.current[tableNumber];
    if (!qrCode) {
      setNotice("This QR code is still loading. Please try again.");
      return;
    }

    const svg = new XMLSerializer().serializeToString(qrCode);
    const file = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const fileUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = `bloom-and-birch-table-${tableNumber}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  }

  function renderNavigation() {
    return navGroups.map((group) => (
      <div className="nav-group" key={group.label}>
        <p className="nav-label">{group.label}</p>
        {group.items.map((item) => (
          <button
            className={`nav-item ${activePage === item.label ? "active" : ""}`}
            key={item.label}
            onClick={() => visitPage(item.label)}
          >
            <Icon name={item.icon as IconName} size={19} />
            <span>{item.label}</span>
            {item.badge && <span className={`nav-badge ${item.label === "Orders" ? "badge-orange" : ""}`}>{item.badge}</span>}
          </button>
        ))}
      </div>
    ));
  }

  const isOrdersPage = activePage === "Orders" || activePage === "Kitchen display";
  const todayOrders = storedOrders.filter((order) => new Date(order.createdAt).toDateString() === new Date().toDateString());
  const todayOrderValue = todayOrders.reduce((sum, order) => sum + order.total, 0);
  const averageOrderValue = todayOrders.length ? todayOrderValue / todayOrders.length : 0;
  const statCards = activePage === "Overview" ? [
    { label: "Unverified order value", value: money(todayOrderValue), change: "", note: "Payment not confirmed", icon: "wallet" as IconName, tint: "peach" },
    { label: "Orders today", value: String(todayOrders.length), change: "", note: "Saved guest orders", icon: "receipt" as IconName, tint: "lavender" },
    { label: "Average order", value: money(averageOrderValue), change: "", note: "Saved guest orders", icon: "trend" as IconName, tint: "mint" },
    { label: "Table sessions", value: "—", change: "", note: "No live session data", icon: "table" as IconName, tint: "butter" },
  ] : null;
  const selectedRevenue = buildOrderPeriod(storedOrders, revenueRange);
  const popularItems = useMemo(() => {
    const counts = new Map<string, number>();
    for (const order of storedOrders) for (const item of order.items) counts.set(item.name, (counts.get(item.name) ?? 0) + item.quantity);
    return Array.from(counts.entries()).sort((left, right) => right[1] - left[1]).slice(0, 3);
  }, [storedOrders]);

  return (
    <main className="app-shell">
      {mobileNavOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); visitPage("Overview"); }}>
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span className="brand-name">savor<span>.</span></span>
        </a>
        <div className="restaurant-switcher-wrap">
          <button className="restaurant-switcher" aria-expanded={restaurantSwitcherOpen} aria-haspopup="listbox" onClick={() => setRestaurantSwitcherOpen((open) => !open)}>
            <span className="restaurant-avatar">{activeRestaurant.name.slice(0, 1)}</span>
            <span className="restaurant-copy"><strong>{activeRestaurant.name}</strong><small>{activeRestaurant.location}</small></span>
            <Icon name="chevronDown" size={16} />
          </button>
          {restaurantSwitcherOpen && <div className="restaurant-switcher-menu" role="listbox" aria-label="Choose restaurant">{restaurants.map((restaurant) => <button type="button" role="option" aria-selected={restaurant.id === activeRestaurantId} key={restaurant.id} className={restaurant.id === activeRestaurantId ? "restaurant-option-active" : ""} onClick={() => { setActiveRestaurantId(restaurant.id); setRestaurantSwitcherOpen(false); }}><strong>{restaurant.name}</strong><span>{restaurant.location}</span></button>)}</div>}
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {renderNavigation()}
          <div className="nav-group">
            <p className="nav-label">ACCOUNT</p>
            <button className={`nav-item ${activePage === "Restaurant settings" ? "active" : ""}`} onClick={() => visitPage("Restaurant settings")}><Icon name="settings" size={19} /><span>Settings</span></button>
            <button className={`nav-item ${activePage === "Platform admin" ? "active" : ""}`} onClick={() => visitPage("Platform admin")}><Icon name="layers" size={19} /><span>Platform admin</span></button>
          </div>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Icon name="spark" size={17} /></div>
            <strong>A little more room to grow?</strong>
            <p>Explore everything Savor can do for you.</p>
            <button onClick={() => setNotice("Your plan details are ready to explore.")}>Explore plans <Icon name="arrow" size={14} /></button>
            <span className="upgrade-decoration deco-one" /><span className="upgrade-decoration deco-two" />
          </div>
          <button className="profile-button" onClick={() => setNotice("Account menu opened.")}>
            <span className="profile-avatar">{activeRestaurant.name.slice(0, 2).toUpperCase()}</span>
            <span className="profile-copy"><strong>{activeRestaurant.name}</strong><small>Restaurant workspace</small></span>
            <Icon name="more" size={18} />
          </button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><span /><span /><span /></button>
          <div className="breadcrumb"><span>{activeRestaurant.name}</span><Icon name="chevron" size={15} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={17} />
              <input aria-label="Search orders, guests, or tables" placeholder="Search anything..." value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <Link className="guest-preview-link" href="/order"><Icon name="external" size={15} /><span>Guest view</span></Link>
            <div className="notification-wrap">
              <button className={`icon-button notification-button ${showNotifications ? "button-active" : ""}`} aria-label="Notifications" onClick={() => setShowNotifications(!showNotifications)}>
                <Icon name="bell" size={19} /><span className="notification-dot" />
              </button>
              {showNotifications && <div className="notification-popover"><strong>You’re all caught up ✨</strong><p>We’ll let you know when something needs your attention.</p></div>}
            </div>
            <div className="topbar-avatar" aria-label={activeRestaurant.name}>{activeRestaurant.name.slice(0, 2).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div>
              <div className="eyebrow"><span className="open-dot" /> YOUR RESTAURANT, AT A GLANCE</div>
              <h1>{activePage}</h1>
              <p className="page-subtitle">{pageDescriptions[activePage] ?? "One happy restaurant, all in one place."}</p>
            </div>
            <div className="welcome-actions">
              <span className="secondary-button date-button"><Icon name="calendar" size={16} /><span>{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></span>
            </div>
          </div>

          {statCards && (
            <div className="stats-grid">
              {statCards.map((card, index) => (
                <article className={`stat-card stat-${card.tint}`} key={card.label}>
                  <div className="stat-top"><span className={`stat-icon icon-${card.tint}`}><Icon name={card.icon} size={19} /></span><button aria-label={`More about ${card.label}`} className="subtle-more"><Icon name="more" size={18} /></button></div>
                  <p className="stat-label">{card.label}</p>
                  <div className="stat-value-row"><strong>{card.value}</strong>{card.change && <span className="stat-change"><Icon name="trend" size={13} /> {card.change}</span>}</div>
                  <p className="stat-note">{index === 3 ? <><span className="occupancy-dots"><i /><i /><i /><i /><i /></span>{card.note}</> : <>{card.note}</>}</p>
                </article>
              ))}
            </div>
          )}

          {activePage === "Overview" && (
            <>
              <div className="content-grid">
                <section className="panel revenue-panel">
                  <div className="panel-header">
                    <div><h2>Order activity</h2><p>Recorded order totals; payment is not verified here.</p></div>
                    <div className="range-picker"><button className="select-button" aria-expanded={revenueRangeOpen} aria-haspopup="listbox" onClick={() => setRevenueRangeOpen((open) => !open)}>{revenueRange} <Icon name="chevronDown" size={15} /></button>{revenueRangeOpen && <div className="range-menu" role="listbox" aria-label="Order period">{["This week", "Last week", "This month", "Last month"].map((range) => <button type="button" role="option" aria-selected={revenueRange === range} className={revenueRange === range ? "range-option-active" : ""} key={range} onClick={() => { setRevenueRange(range); setRevenueRangeOpen(false); }}>{range}</button>)}</div>}</div>
                  </div>
                  <div className="revenue-summary"><strong>{money(selectedRevenue.total)}</strong>{selectedRevenue.previousTotal > 0 && <span className="positive-pill"><Icon name="trend" size={13} /> {selectedRevenue.change}</span>}<small>{selectedRevenue.comparison}</small></div>
                  {!selectedRevenue.hasOrders ? <div className="chart-empty">No recorded orders for this period.</div> : <div className="chart" role="img" aria-label={`${revenueRange} recorded order total ${money(selectedRevenue.total)}`}>
                    <div className="chart-y-labels"><span>{money(selectedRevenue.max)}</span><span>{money(selectedRevenue.max * .66)}</span><span>{money(selectedRevenue.max * .33)}</span><span>₹0</span></div>
                    <div className="chart-plot">
                      <div className="chart-lines"><span /><span /><span /><span /></div>
                      <svg className="chart-svg" viewBox="0 0 640 160" preserveAspectRatio="none" aria-hidden="true">
                        <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#f4a779" stopOpacity=".25" /><stop offset="100%" stopColor="#f4a779" stopOpacity="0" /></linearGradient></defs>
                        <path d={selectedRevenue.fill} fill="url(#chartFill)" />
                        <path d={selectedRevenue.line} fill="none" stroke="#de8f61" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                        <circle cx={selectedRevenue.pointX} cy={selectedRevenue.pointY} r="5" fill="#fff" stroke="#de8f61" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                      </svg>
                      <div className="chart-tooltip"><strong>{selectedRevenue.tooltipAmount}</strong><span>{selectedRevenue.tooltipDate}</span></div>
                      <div className="chart-x-labels">{selectedRevenue.labels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}</div>
                    </div>
                  </div>}
                </section>

                <section className="panel table-panel">
                  <div className="panel-header"><div><h2>Table activity</h2><p>{activeRestaurant.tableCount} configured tables</p></div></div>
                  <div className="table-empty-state"><Icon name="table" size={25} /><strong>No live table-session data</strong><span>Occupancy appears here when table sessions are tracked.</span></div>
                  <button className="text-link" onClick={() => visitPage("Tables & QR")}>View floor plan <Icon name="arrow" size={15} /></button>
                </section>
              </div>

              <div className="bottom-grid">
                <section className="panel orders-panel">
                  <div className="panel-header orders-header">
                    <div><div className="heading-with-count"><h2>Recent orders</h2><span className="count-pill">{orders.length}</span></div><p>Saved guest orders.</p></div>
                    <button className="text-link" onClick={() => visitPage("Orders")}>All orders <Icon name="arrow" size={15} /></button>
                  </div>
                  <div className="order-list">
                    {orders.slice(0, 4).map((order) => (
                      <div className="order-row" key={order.id}>
                        <span className={`guest-avatar avatar-${order.initials.toLowerCase().slice(0, 1)}`}>{order.initials}</span>
                        <div className="order-main"><strong>{order.guest}</strong><span>{order.table} <i>·</i> {order.items.split(" · ")[0]}</span></div>
                        <span className={`status-pill status-${order.status.toLowerCase()}`}><i />{order.status}</span>
                        <span className="order-total">{money(order.total)}</span>
                        <span className="order-time"><Icon name="clock" size={13} />{order.time}</span>
                      </div>
                    ))}
                    {orders.length === 0 && <div className="empty-state"><strong>No saved orders</strong><p>Orders placed from a table will appear here.</p></div>}
                  </div>
                </section>
                <section className="panel popular-panel">
                  <div className="panel-header"><div><h2>Popular items</h2><p>Counts from saved guest orders.</p></div></div>
                  {popularItems.length ? <div className="popular-list">{popularItems.map(([name, count]) => <div className="popular-item" key={name}><span className="dish-emoji">•</span><div className="dish-copy"><strong>{name}</strong><span>Guest orders</span></div><strong className="dish-count">{count} <small>sold</small></strong></div>)}</div> : <div className="empty-state"><strong>No item sales recorded</strong><p>Real item counts appear after guest orders are saved.</p></div>}
                  <button className="text-link popular-link" onClick={() => visitPage("Menu")}>Manage your menu <Icon name="arrow" size={15} /></button>
                </section>
              </div>
            </>
          )}

          {(isOrdersPage || activePage === "Menu" || activePage === "Tables & QR" || activePage === "Restaurant settings") && (
            <section className="panel full-panel">
              <div className="panel-header"><div><h2>{activePage === "Kitchen display" ? "On the pass" : activePage === "Orders" ? "All orders" : activePage === "Menu" ? "Your menus" : activePage === "Tables & QR" ? "Your tables" : "Restaurant details"}</h2><p>{activePage === "Kitchen display" ? "A clear view of what the kitchen is cooking." : activePage === "Menu" ? `Manage menus for ${activeRestaurant.name}.` : activePage === "Tables & QR" ? `Your dining room at ${activeRestaurant.name}, ready for the next guest.` : activePage === "Restaurant settings" ? "The finishing touches that make it yours." : "A real-time view of every guest order."}</p></div>
                {activePage === "Menu" && <button className="primary-button compact-button" onClick={() => setShowMenuModal(true)}><Icon name="plus" size={16} />Add menu</button>}
                {activePage === "Menu" && <button className="secondary-button compact-button" onClick={() => setShowMenuItemModal(true)}><Icon name="plus" size={16} />Add food</button>}
                {activePage === "Tables & QR" && <button className="secondary-button compact-button" onClick={() => setQrModal("all")}><Icon name="qr" size={16} />Print QR codes</button>}
                {activePage === "Restaurant settings" && <button className="primary-button compact-button" disabled={settingsSaving} onClick={saveRestaurantSettings}><Icon name="check" size={16} />{settingsSaving ? "Saving…" : "Save changes"}</button>}
                {isOrdersPage && <button className="secondary-button compact-button" onClick={() => setOrderFilter(orderFilter === "All orders" ? "Preparing" : "All orders")}><Icon name="filter" size={16} />{orderFilter === "All orders" ? "Filter" : "Preparing only"}</button>}
              </div>
              {isOrdersPage && <div className="filter-tabs">{["All orders", "Placed", "Preparing", "Ready", "Served"].map((filter) => <button key={filter} className={orderFilter === filter ? "filter-active" : ""} onClick={() => setOrderFilter(filter)}>{filter}</button>)}</div>}
          {activePage === "Kitchen display" && tableAlerts.length > 0 && <section className="panel full-panel" style={{ marginBottom: 16 }}><div className="panel-header"><div><h2>Staff requests</h2><p>Guest calls from their table</p></div></div><div className="filter-tabs">{tableAlerts.map((alert) => <span className="status-pill status-placed" key={alert.id}><i />Table {alert.table} · Staff requested</span>)}</div></section>}

          {isOrdersPage && (
                <div className="full-orders-list">{filteredOrders.map((order) => (
                  <article className={`full-order ${activePage === "Kitchen display" ? "kitchen-card" : ""}`} key={order.id}>
                    <div className={`guest-avatar avatar-${order.initials.toLowerCase().slice(0, 1)}`}>{order.initials}</div>
                    <div className="full-order-info"><div className="full-order-title"><strong>{order.guest}</strong><span>{order.id}</span></div><p>{order.table} <i>·</i> {order.items}</p><small><Icon name="clock" size={13} />Placed {order.time}</small></div>
                    <span className={`status-pill status-${order.status.toLowerCase()}`}><i />{order.status}</span><strong className="order-total">{money(order.total)}</strong>
                    <button className="secondary-button advance-button" disabled={order.status === "Served"} onClick={() => advanceOrder(order.id)}>{order.status === "Placed" ? "Start preparing" : order.status === "Preparing" ? "Mark ready" : order.status === "Ready" ? "Mark served" : "Served"}{order.status !== "Served" && <Icon name="arrow" size={14} />}</button>
                  </article>
                ))}{filteredOrders.length === 0 && <div className="empty-state"><span>🌿</span><strong>No orders just yet</strong><p>Try a different search or filter.</p></div>}</div>
              )}
              {activePage === "Menu" && <>
                <div className="menu-collection-list">{activeRestaurant.menus.map((menu) => <article className="menu-collection-card" key={menu.id}><div><strong>{menu.name}</strong><span>{menu.categories.join(" · ")}</span></div><button className="subtle-more" onClick={() => removeMenuCollection(menu.id)} aria-label={`Remove ${menu.name} menu`}><Icon name="close" size={17} /></button></article>)}{activeRestaurant.menus.length === 0 && <div className="empty-state"><strong>No menus yet</strong><p>Add a menu to make it available to guests.</p></div>}</div>
              </>}
              {activePage === "Tables & QR" && <><div className="table-count-control"><div><strong>Tables & QR codes</strong><span>Each table gets its own guest menu link.</span></div><label>Number of tables<input type="number" min={1} max={200} value={activeRestaurant.tableCount} onChange={(event) => { const count = Number(event.target.value); if (Number.isInteger(count) && count >= 1 && count <= 200) updateActiveRestaurant((restaurant) => ({ ...restaurant, tableCount: count })); }} /></label></div><div className="tables-grid">{Array.from({ length: activeRestaurant.tableCount }, (_, index) => <article className={`floor-table ${index % 4 !== 1 ? "floor-occupied" : ""}`} key={index}><span className="floor-table-icon"><Icon name="table" size={21} /></span><strong>Table {String(index + 1).padStart(2, "0")}</strong><span>{index % 4 === 1 ? "Available" : `${(index % 3) + 2} guests · ${index + 2} min`}</span><button onClick={() => setQrModal(String(index + 1).padStart(2, "0"))}><Icon name="qr" size={15} />View QR</button></article>)}</div></>}
              {activePage === "Restaurant settings" && <div className="settings-form"><label>Restaurant name<input value={activeRestaurant.name} onChange={(event) => updateActiveRestaurant((restaurant) => ({ ...restaurant, name: event.target.value }))} /></label><label>Public email<input type="email" autoComplete="email" value={restaurantEmail} onChange={(event) => setRestaurantEmail(event.target.value)} /></label><label>Phone number<input type="tel" autoComplete="tel" value={restaurantPhone} onChange={(event) => setRestaurantPhone(event.target.value)} /></label><label>Restaurant address<input value={activeRestaurant.location} onChange={(event) => updateActiveRestaurant((restaurant) => ({ ...restaurant, location: event.target.value }))} /></label><label className="setting-toggle"><span><strong>Accept online orders</strong><small>Let guests scan, order, and pay from the table.</small></span><input type="checkbox" defaultChecked /></label><label className="setting-toggle"><span><strong>Table-side waiter calls</strong><small>Let guests ask your team for a little help.</small></span><input type="checkbox" defaultChecked /></label></div>}
            </section>
          )}

          {activePage === "Menu" && <section className="panel owner-menu-panel"><div className="panel-header"><div><h2>Guest menu</h2><p>Prices in rupees · live items shown on your guest ordering page.</p></div><span className="menu-live-count">{(activeRestaurant.items ?? []).length} dishes · Live</span></div><div className="menu-grid">{(activeRestaurant.items ?? []).map((item) => <article className="menu-item" key={item.id}><span className="menu-emoji">{item.emoji}</span><div><strong>{item.name}</strong><span>{item.category} · {item.description}</span></div><strong className="menu-price">₹{item.price.toFixed(0)}</strong><span className="menu-available">Available</span></article>)}</div></section>}
          {sectionCards[activePage] && activePage !== "Platform admin" && <section className="section-cards">{sectionCards[activePage].map((card) => <article className="panel section-card" key={card.title}><span className="section-card-icon"><Icon name={card.icon} size={19} /></span><p>{card.title}</p><strong>{activePage === "Customers" ? card.title === "Total guests" ? storedCustomers.length.toLocaleString() : card.title === "Returning guests" ? `${storedCustomers.length ? Math.round(storedCustomers.filter((guest) => guest.visitCount > 1).length / storedCustomers.length * 100) : 0}%` : "—" : activePage === "Payments" ? card.title === "Today's revenue" ? `₹${storedOrders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}` : card.title === "Average check" ? `₹${(storedOrders.length ? storedOrders.reduce((sum, order) => sum + order.total, 0) / storedOrders.length : 0).toFixed(2)}` : "—" : card.metric}</strong><small>{activePage === "Customers" && card.title === "Guest satisfaction" ? "No reviews recorded" : activePage === "Payments" && card.title === "Today's revenue" ? "Recorded orders · payment unverified" : card.subtitle}</small></article>)}</section>}

          {(activePage === "Customers" || activePage === "Team" || activePage === "Payments" || activePage === "Reviews") && (
            <section className="panel full-panel details-panel">
              <div className="panel-header"><div><h2>{activePage === "Customers" ? "Your regulars" : activePage === "Team" ? "Your wonderful people" : activePage === "Payments" ? "Recent transactions" : activePage === "Reviews" ? "Lovely things your guests said" : "Your restaurants"}</h2><p>A little more detail to help you stay in the loop.</p></div><button className="secondary-button compact-button" onClick={() => setNotice(`${activePage} report downloaded.`)}><Icon name="download" size={16} />Export</button></div>
              {activePage === "Customers" && <div className="simple-list">{customerLoadError ? <div className="empty-state"><strong>Customer database unavailable</strong><p>{customerLoadError}</p></div> : storedCustomers.length === 0 ? <div className="empty-state"><strong>No customer visits recorded yet</strong><p>Customers appear here after they share their name and mobile at a table and place an order.</p></div> : storedCustomers.map((guest) => <div className="simple-row" key={guest.id}><span className="guest-avatar">{guest.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><div><strong>{guest.name}</strong><small>{guest.phone} · Last visit {new Date(guest.lastVisitAt).toLocaleDateString()}</small></div><span className="simple-meta">{guest.visitCount} visits</span><span className="review-tag">{guest.visitCount > 1 ? "Returning" : "New guest"}</span></div>)}</div>}
              {activePage === "Team" && <div className="simple-list"><div className="empty-state"><strong>Team records need to be added</strong><p>The previous names were sample data. Staff profiles and shift tracking are not connected to a database yet.</p></div></div>}
              {activePage === "Payments" && <div className="simple-list">{customerLoadError ? <div className="empty-state"><strong>Order history unavailable</strong><p>{customerLoadError}</p></div> : storedOrders.length === 0 ? <div className="empty-state"><strong>No orders recorded yet</strong><p>Orders placed from a table appear here. Payment stays unverified until a payment provider confirms it.</p></div> : storedOrders.map((order) => <div className="payment-row" key={order.id}><span className="payment-icon"><Icon name="wallet" size={17} /></span><div><strong>{order.customerName} · Table {order.table}</strong><small>{new Date(order.createdAt).toLocaleString()} · {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}</small></div><strong>₹{order.total.toFixed(2)}</strong><span className="review-tag">Payment unverified</span></div>)}</div>}
              {activePage === "Reviews" && <div className="simple-list"><div className="empty-state"><strong>No verified reviews recorded</strong><p>The previous reviews were sample data. Review submission and storage are not connected yet.</p></div></div>}
            </section>
          )}

          {activePage === "Platform admin" && <PlatformAdminPanel onNotice={(message) => { setNotice(message); window.setTimeout(() => setNotice(""), 3000); }} />}

          <footer className="page-footer"><span>Made for the people who make the food. <span>♥</span></span><span>Need a hand? <button onClick={() => visitPage("Reviews")}>We’re right here <Icon name="arrow" size={13} /></button></span></footer>
        </div>
      </section>

      {notice && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={14} /></span>{notice}<button aria-label="Dismiss message" onClick={() => setNotice("")}><Icon name="close" size={15} /></button></div>}

      {showMenuModal && <div className="guest-modal-backdrop" onClick={() => setShowMenuModal(false)}><section className="menu-setup-modal" role="dialog" aria-modal="true" aria-labelledby="menu-setup-heading" onClick={(event) => event.stopPropagation()}>
        <button className="guest-modal-close" onClick={() => setShowMenuModal(false)} aria-label="Close"><Icon name="close" size={18} /></button>
        <span className="guest-section-eyebrow">MAKE IT YOURS</span><h2 id="menu-setup-heading">Add a menu</h2><p>Create a menu for a service, day, or occasion. Guests will be able to choose it from their table.</p>
        <label className="menu-name-field">Menu name<input autoFocus value={newMenuName} onChange={(event) => setNewMenuName(event.target.value)} placeholder="e.g. Happy hour" /></label>
        <fieldset className="menu-category-options"><legend>Include categories</legend>{menuCategoryNames.map((category) => <label key={category}><input type="checkbox" checked={newMenuCategories.includes(category)} onChange={(event) => setNewMenuCategories((current) => event.target.checked ? [...current, category] : current.filter((value) => value !== category))} /><span>{category}</span></label>)}</fieldset>
        <button className="guest-primary-button" onClick={addMenuCollection}>Create menu <span>Save</span></button>
      </section></div>}

      {showMenuItemModal && <div className="guest-modal-backdrop" onClick={() => setShowMenuItemModal(false)}><section className="menu-setup-modal" role="dialog" aria-modal="true" aria-labelledby="menu-item-heading" onClick={(event) => event.stopPropagation()}>
        <button className="guest-modal-close" onClick={() => setShowMenuItemModal(false)} aria-label="Close"><Icon name="close" size={18} /></button>
        <span className="guest-section-eyebrow">OWNER MENU</span><h2 id="menu-item-heading">Add food or drink</h2><p>Guests will see this item on its matching menu category.</p>
        <label className="menu-name-field">Item name<input value={newMenuItem.name} onChange={(event) => setNewMenuItem((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Masala dosa" /></label>
        <label className="menu-name-field">Description<input value={newMenuItem.description} onChange={(event) => setNewMenuItem((current) => ({ ...current, description: event.target.value }))} placeholder="Ingredients and short details" /></label>
        <div className="menu-item-form-row"><label className="menu-name-field">Price (INR)<input type="number" min="1" step="1" value={newMenuItem.price} onChange={(event) => setNewMenuItem((current) => ({ ...current, price: event.target.value }))} placeholder="199" /></label><label className="menu-name-field">Category<select value={newMenuItem.category} onChange={(event) => setNewMenuItem((current) => ({ ...current, category: event.target.value as MenuCategory }))}>{menuCategoryNames.map((category) => <option key={category} value={category}>{category}</option>)}</select></label></div>
        <button className="guest-primary-button" onClick={addMenuItem}>Add to guest menu <span>Save</span></button>
      </section></div>}

      {qrModal && <div className="qr-sheet-backdrop" onClick={() => setQrModal(null)}><section className="qr-sheet" role="dialog" aria-modal="true" aria-labelledby="qr-sheet-heading" onClick={(event) => event.stopPropagation()}>
        <button className="qr-sheet-close" aria-label="Close QR codes" onClick={() => setQrModal(null)}><Icon name="close" size={18} /></button>
        <div className="qr-sheet-head"><div><span className="qr-sheet-eyebrow">READY FOR YOUR TABLES</span><h2 id="qr-sheet-heading">{qrModal === "all" ? "Your table QR codes" : `Table ${qrModal} QR code`}</h2><p>Guests scan the code to open your menu and order from their table.</p><p className="qr-sheet-origin">QR links open at: <strong>{appOrigin || "Preparing address…"}</strong></p>{qrUsesLocalhost && <p className="qr-local-warning">This QR points to localhost, which your phone can’t reach. Set NEXT_PUBLIC_APP_URL to your public website URL (or this computer’s Wi-Fi IP) and restart the app.</p>}</div><div className="qr-sheet-actions">{qrModal !== "all" && <button className="secondary-button qr-print-button" onClick={() => window.print()}>Print this code</button>}{qrModal === "all" && <button className="secondary-button qr-print-button" onClick={() => window.print()}>Print all codes</button>}{qrModal !== "all" && <button className="primary-button qr-print-button" onClick={() => downloadQrCode(qrModal)}><Icon name="download" size={15} />Download QR</button>}</div></div>
        <div className={`qr-sheet-grid ${qrModal === "all" ? "qr-sheet-grid-all" : ""}`}>{(qrModal === "all" ? Array.from({ length: activeRestaurant.tableCount }, (_, index) => String(index + 1).padStart(2, "0")) : [qrModal]).map((tableNumber) => {
          const guestUrl = new URLSearchParams({ table: tableNumber, restaurant: activeRestaurant.id }).toString();
          const targetUrl = appOrigin ? `${appOrigin}/order?${guestUrl}` : "";
          return <article className="qr-print-card" key={tableNumber}><span className="qr-print-table">TABLE {tableNumber}</span>{targetUrl ? <QRCodeSVG ref={(node) => { qrCodeRefs.current[tableNumber] = node; }} value={targetUrl} size={qrModal === "all" ? 112 : 190} level="M" includeMargin /> : <span className="qr-loading">Preparing QR code…</span>}<strong>{activeRestaurant.name}</strong><small>Scan to view menu & order</small>{qrModal === "all" && <button className="qr-download-card" onClick={() => downloadQrCode(tableNumber)}><Icon name="download" size={13} />Download QR</button>}</article>;
        })}</div>
        <div className="qr-sheet-footer"><span>Print these codes and place one on each table.</span><a href={`/order?${new URLSearchParams({ table: qrModal === "all" ? "01" : qrModal, restaurant: activeRestaurant.id }).toString()}`} target="_blank" rel="noreferrer">Preview guest menu <Icon name="external" size={14} /></a></div>
      </section></div>}
    </main>
  );
}
