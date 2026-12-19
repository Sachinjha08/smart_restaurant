"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  initialRestaurants,
  menuCategoryNames,
  readRestaurantSetups,
  saveRestaurantSetups,
  type MenuCategory,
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
  status: "Preparing" | "Ready" | "Served";
  initials: string;
};

const configuredAppOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");

const initialOrders: Order[] = [
  { id: "#1048", guest: "Olivia Rhye", table: "Table 08", items: "2 items · Margherita pizza, Lemonade", total: 32.5, time: "2 min ago", status: "Preparing", initials: "OR" },
  { id: "#1047", guest: "Phoenix Baker", table: "Table 03", items: "3 items · Truffle pasta, Garlic bread +1", total: 48, time: "6 min ago", status: "Ready", initials: "PB" },
  { id: "#1046", guest: "Lana Steiner", table: "Table 12", items: "1 item · Grilled salmon", total: 24, time: "9 min ago", status: "Preparing", initials: "LS" },
  { id: "#1045", guest: "Demi Wilkinson", table: "Table 05", items: "4 items · Sunday roast, 2 drinks +1", total: 67.5, time: "12 min ago", status: "Served", initials: "DW" },
];

const navGroups = [
  { label: "WORKSPACE", items: [{ label: "Overview", icon: "grid" }, { label: "Orders", icon: "receipt", badge: "8" }, { label: "Kitchen display", icon: "chef", badge: "3" }, { label: "Menu", icon: "menu" }, { label: "Tables & QR", icon: "table" }] },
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
    { icon: "users", title: "On shift today", subtitle: "Across front of house and kitchen", metric: "8" },
    { icon: "clock", title: "Hours this week", subtitle: "Team hours logged so far", metric: "124h" },
    { icon: "check", title: "Shift coverage", subtitle: "Your schedule is looking good", metric: "100%" },
  ],
  Payments: [
    { icon: "wallet", title: "Today's revenue", subtitle: "Across all payment methods", metric: "$2,840" },
    { icon: "receipt", title: "Average check", subtitle: "Per completed table", metric: "$42.60" },
    { icon: "trend", title: "Tips collected", subtitle: "Your team will appreciate this", metric: "$386" },
  ],
  Reviews: [
    { icon: "star", title: "Your rating", subtitle: "Based on 328 guest reviews", metric: "4.9 / 5" },
    { icon: "users", title: "This month's reviews", subtitle: "A whole lot of love this month", metric: "48" },
    { icon: "clock", title: "Need a reply", subtitle: "A personal reply goes a long way", metric: "3" },
  ],
  "Platform admin": [
    { icon: "store", title: "Restaurants", subtitle: "Independent teams on Savor", metric: "24" },
    { icon: "users", title: "Platform members", subtitle: "Restaurant owners and their teams", metric: "1,286" },
    { icon: "trend", title: "Monthly revenue", subtitle: "Across your restaurant group", metric: "$48,290" },
  ],
};

function money(value: number) {
  return `$${value.toFixed(2)}`;
}

export default function Home() {
  const [activePage, setActivePage] = useState("Overview");
  const [orders, setOrders] = useState(initialOrders);
  const [orderFilter, setOrderFilter] = useState("All orders");
  const [search, setSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [restaurantSwitcherOpen, setRestaurantSwitcherOpen] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [newMenuName, setNewMenuName] = useState("");
  const [newMenuCategories, setNewMenuCategories] = useState<MenuCategory[]>([...menuCategoryNames]);
  const [restaurants, setRestaurants] = useState(initialRestaurants);
  const [restaurantSetupLoaded, setRestaurantSetupLoaded] = useState(false);
  const [activeRestaurantId, setActiveRestaurantId] = useState(initialRestaurants[0].id);
  const [qrModal, setQrModal] = useState<string | null>(null);
  const [appOrigin, setAppOrigin] = useState(configuredAppOrigin ?? "");
  const qrCodeRefs = useRef<Record<string, SVGSVGElement | null>>({});

  useEffect(() => {
    if (!configuredAppOrigin) setAppOrigin(window.location.origin);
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

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesFilter = orderFilter === "All orders" || order.status === orderFilter;
      const matchesSearch = !query || `${order.id} ${order.guest} ${order.table} ${order.items}`.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [orders, orderFilter, search]);

  function advanceOrder(orderId: string) {
    const order = orders.find((current) => current.id === orderId);
    if (!order) return;
    const nextStatus: Order["status"] =
      order.status === "Preparing" ? "Ready" : order.status === "Ready" ? "Served" : "Served";
    setOrders((current) =>
      current.map((order) => {
        if (order.id !== orderId) return order;
        return { ...order, status: nextStatus };
      }),
    );
    setNotice(`${order.id} marked ${nextStatus.toLowerCase()}.`);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function visitPage(page: string) {
    setActivePage(page);
    setMobileNavOpen(false);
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
  const statCards = activePage === "Overview" ? [
    { label: "Today's revenue", value: "$2,840", change: "+12.8%", note: "vs. yesterday", icon: "wallet" as IconName, tint: "peach" },
    { label: "Orders today", value: "68", change: "+8.2%", note: "vs. yesterday", icon: "receipt" as IconName, tint: "lavender" },
    { label: "Avg. order value", value: "$42.60", change: "+4.3%", note: "vs. yesterday", icon: "trend" as IconName, tint: "mint" },
    { label: "Table occupancy", value: "76%", change: "18 of 24", note: "tables occupied", icon: "table" as IconName, tint: "butter" },
  ] : null;

  return (
    <main className="app-shell">
      {mobileNavOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); visitPage("Overview"); }}>
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span className="brand-name">savor<span>.</span></span>
        </a>
        <button className="restaurant-switcher" aria-expanded={restaurantSwitcherOpen} onClick={() => setRestaurantSwitcherOpen((open) => !open)}>
          <span className="restaurant-avatar">{activeRestaurant.name.slice(0, 1)}</span>
          <span className="restaurant-copy"><strong>{activeRestaurant.name}</strong><small>{activeRestaurant.location}</small></span>
          <Icon name="chevronDown" size={16} />
        </button>
        {restaurantSwitcherOpen && <div className="restaurant-switcher-menu">{restaurants.map((restaurant) => <button key={restaurant.id} className={restaurant.id === activeRestaurantId ? "restaurant-option-active" : ""} onClick={() => { setActiveRestaurantId(restaurant.id); setRestaurantSwitcherOpen(false); }}><strong>{restaurant.name}</strong><span>{restaurant.location}</span></button>)}</div>}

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
            <span className="profile-avatar">JD</span>
            <span className="profile-copy"><strong>Jamie Davis</strong><small>Restaurant owner</small></span>
            <Icon name="more" size={18} />
          </button>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><span /><span /><span /></button>
          <div className="breadcrumb"><span>Bloom & Birch</span><Icon name="chevron" size={15} /><strong>{activePage}</strong></div>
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
            <div className="topbar-avatar">JD</div>
          </div>
        </header>

        <div className="page-content">
          <div className="welcome-row">
            <div>
              <div className="eyebrow"><span className="open-dot" /> YOUR RESTAURANT, AT A GLANCE</div>
              <h1>{activePage === "Overview" ? <>Good morning, Jamie <span className="wave">✳</span></> : activePage}</h1>
              <p className="page-subtitle">{pageDescriptions[activePage] ?? "One happy restaurant, all in one place."}</p>
            </div>
            <div className="welcome-actions">
              <button className="secondary-button date-button"><Icon name="calendar" size={16} /><span>Today, Oct 24</span><Icon name="chevronDown" size={15} /></button>
              <button className="primary-button" onClick={() => setShowNewOrder(true)}><Icon name="plus" size={17} /><span>New order</span></button>
            </div>
          </div>

          {statCards && (
            <div className="stats-grid">
              {statCards.map((card, index) => (
                <article className={`stat-card stat-${card.tint}`} key={card.label}>
                  <div className="stat-top"><span className={`stat-icon icon-${card.tint}`}><Icon name={card.icon} size={19} /></span><button aria-label={`More about ${card.label}`} className="subtle-more"><Icon name="more" size={18} /></button></div>
                  <p className="stat-label">{card.label}</p>
                  <div className="stat-value-row"><strong>{card.value}</strong>{index !== 3 && <span className="stat-change"><Icon name="trend" size={13} /> {card.change}</span>}</div>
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
                    <div><h2>A good day, so far</h2><p>Your revenue is looking lovely.</p></div>
                    <button className="select-button" onClick={() => setNotice("Showing revenue for this week.")}>This week <Icon name="chevronDown" size={15} /></button>
                  </div>
                  <div className="revenue-summary"><strong>$18,240</strong><span className="positive-pill"><Icon name="trend" size={13} /> 12.8%</span><small>vs. last week</small></div>
                  <div className="chart" role="img" aria-label="Weekly revenue chart, highest on Saturday">
                    <div className="chart-y-labels"><span>$5k</span><span>$3.5k</span><span>$2k</span><span>$0</span></div>
                    <div className="chart-plot">
                      <div className="chart-lines"><span /><span /><span /><span /></div>
                      <svg className="chart-svg" viewBox="0 0 640 160" preserveAspectRatio="none" aria-hidden="true">
                        <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#f4a779" stopOpacity=".25" /><stop offset="100%" stopColor="#f4a779" stopOpacity="0" /></linearGradient></defs>
                        <path d="M0 119 C32 112 39 88 78 94 S129 111 160 83 S215 79 242 91 S298 106 321 69 S376 76 402 58 S462 88 482 48 S535 45 562 62 S611 26 640 20 L640 160 L0 160Z" fill="url(#chartFill)" />
                        <path d="M0 119 C32 112 39 88 78 94 S129 111 160 83 S215 79 242 91 S298 106 321 69 S376 76 402 58 S462 88 482 48 S535 45 562 62 S611 26 640 20" fill="none" stroke="#de8f61" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                        <circle cx="562" cy="62" r="5" fill="#fff" stroke="#de8f61" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                      </svg>
                      <div className="chart-tooltip"><strong>$3,680</strong><span>Saturday, Oct 19</span></div>
                      <div className="chart-x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
                    </div>
                  </div>
                </section>

                <section className="panel table-panel">
                  <div className="panel-header"><div><h2>At a glance</h2><p>All set for a lovely service.</p></div><button className="subtle-more" aria-label="More table options"><Icon name="more" /></button></div>
                  <div className="table-visual">
                    <div className="table-center"><div className="table-center-ring"><span>76%</span><small>occupied</small></div></div>
                    <span className="mini-table mt-1 occupied"><i />01</span><span className="mini-table mt-2"><i />02</span><span className="mini-table mt-3 occupied"><i />03</span><span className="mini-table mt-4 occupied"><i />04</span><span className="mini-table mt-5"><i />05</span><span className="mini-table mt-6 occupied"><i />06</span><span className="mini-table mt-7"><i />07</span><span className="mini-table mt-8 occupied"><i />08</span>
                  </div>
                  <div className="table-legend"><span><i className="legend-occupied" />Occupied <strong>18</strong></span><span><i className="legend-free" />Available <strong>6</strong></span></div>
                  <button className="text-link" onClick={() => visitPage("Tables & QR")}>View floor plan <Icon name="arrow" size={15} /></button>
                </section>
              </div>

              <div className="bottom-grid">
                <section className="panel orders-panel">
                  <div className="panel-header orders-header">
                    <div><div className="heading-with-count"><h2>Recent orders</h2><span className="count-pill">8</span></div><p>A little peek at the latest.</p></div>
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
                  </div>
                </section>
                <section className="panel popular-panel">
                  <div className="panel-header"><div><h2>Little crowd favorites</h2><p>Your most-loved dishes today.</p></div><button className="subtle-more" aria-label="More popular items"><Icon name="more" /></button></div>
                  <div className="popular-list">
                    <div className="popular-item"><span className="dish-emoji dish-pizza">🍕</span><div className="dish-copy"><strong>Garden Margherita</strong><span>Wood-fired · Main</span></div><strong className="dish-count">24 <small>sold</small></strong></div>
                    <div className="popular-item"><span className="dish-emoji dish-pasta">🍝</span><div className="dish-copy"><strong>Sunday Truffle Pasta</strong><span>House favorite · Main</span></div><strong className="dish-count">18 <small>sold</small></strong></div>
                    <div className="popular-item"><span className="dish-emoji dish-cake">🍰</span><div className="dish-copy"><strong>Honeycomb Cheesecake</strong><span>A little something sweet</span></div><strong className="dish-count">16 <small>sold</small></strong></div>
                  </div>
                  <button className="text-link popular-link" onClick={() => visitPage("Menu")}>Explore your menu <Icon name="arrow" size={15} /></button>
                </section>
              </div>
            </>
          )}

          {(isOrdersPage || activePage === "Menu" || activePage === "Tables & QR" || activePage === "Restaurant settings") && (
            <section className="panel full-panel">
              <div className="panel-header"><div><h2>{activePage === "Kitchen display" ? "On the pass" : activePage === "Orders" ? "All orders" : activePage === "Menu" ? "Your menus" : activePage === "Tables & QR" ? "Your tables" : "Restaurant details"}</h2><p>{activePage === "Kitchen display" ? "A clear view of what the kitchen is cooking." : activePage === "Menu" ? `Manage menus for ${activeRestaurant.name}.` : activePage === "Tables & QR" ? `Your dining room at ${activeRestaurant.name}, ready for the next guest.` : activePage === "Restaurant settings" ? "The finishing touches that make it yours." : "A real-time view of every guest order."}</p></div>
                {activePage === "Menu" && <button className="primary-button compact-button" onClick={() => setShowMenuModal(true)}><Icon name="plus" size={16} />Add menu</button>}
                {activePage === "Tables & QR" && <button className="secondary-button compact-button" onClick={() => setQrModal("all")}><Icon name="qr" size={16} />Print QR codes</button>}
                {activePage === "Restaurant settings" && <button className="primary-button compact-button" onClick={() => setNotice("Restaurant details saved.")}><Icon name="check" size={16} />Save changes</button>}
                {isOrdersPage && <button className="secondary-button compact-button" onClick={() => setOrderFilter(orderFilter === "All orders" ? "Preparing" : "All orders")}><Icon name="filter" size={16} />{orderFilter === "All orders" ? "Filter" : "Preparing only"}</button>}
              </div>
              {isOrdersPage && <div className="filter-tabs">{["All orders", "Preparing", "Ready", "Served"].map((filter) => <button key={filter} className={orderFilter === filter ? "filter-active" : ""} onClick={() => setOrderFilter(filter)}>{filter}{filter === "Preparing" && <span>3</span>}</button>)}</div>}
              {isOrdersPage && (
                <div className="full-orders-list">{filteredOrders.map((order) => (
                  <article className={`full-order ${activePage === "Kitchen display" ? "kitchen-card" : ""}`} key={order.id}>
                    <div className={`guest-avatar avatar-${order.initials.toLowerCase().slice(0, 1)}`}>{order.initials}</div>
                    <div className="full-order-info"><div className="full-order-title"><strong>{order.guest}</strong><span>{order.id}</span></div><p>{order.table} <i>·</i> {order.items}</p><small><Icon name="clock" size={13} />Placed {order.time}</small></div>
                    <span className={`status-pill status-${order.status.toLowerCase()}`}><i />{order.status}</span><strong className="order-total">{money(order.total)}</strong>
                    <button className="secondary-button advance-button" onClick={() => advanceOrder(order.id)}>{order.status === "Preparing" ? "Mark ready" : order.status === "Ready" ? "Mark served" : "Served"}{order.status !== "Served" && <Icon name="arrow" size={14} />}</button>
                  </article>
                ))}{filteredOrders.length === 0 && <div className="empty-state"><span>🌿</span><strong>No orders just yet</strong><p>Try a different search or filter.</p></div>}</div>
              )}
              {activePage === "Menu" && <>
                <div className="menu-collection-list">{activeRestaurant.menus.map((menu) => <article className="menu-collection-card" key={menu.id}><div><strong>{menu.name}</strong><span>{menu.categories.join(" · ")}</span></div><button className="subtle-more" onClick={() => removeMenuCollection(menu.id)} aria-label={`Remove ${menu.name} menu`}><Icon name="close" size={17} /></button></article>)}{activeRestaurant.menus.length === 0 && <div className="empty-state"><strong>No menus yet</strong><p>Add a menu to make it available to guests.</p></div>}</div>
                <div className="menu-grid">{[{ emoji: "🍕", title: "Garden Margherita", category: "Mains · Vegetarian", price: "$18.00" }, { emoji: "🍝", title: "Sunday Truffle Pasta", category: "Mains · House favorite", price: "$24.00" }, { emoji: "🥗", title: "Little Gem Caesar", category: "Starters · Vegetarian", price: "$14.00" }, { emoji: "🍰", title: "Honeycomb Cheesecake", category: "Desserts · Contains dairy", price: "$12.00" }, { emoji: "🍋", title: "Garden Lemonade", category: "Drinks · House-made", price: "$7.00" }, { emoji: "🍣", title: "Sesame Salmon Bowl", category: "Mains · Gluten-free", price: "$22.00" }].map((item) => <article className="menu-item" key={item.title}><span className="menu-emoji">{item.emoji}</span><div><strong>{item.title}</strong><span>{item.category}</span></div><strong className="menu-price">{item.price}</strong><button className="subtle-more" aria-label={`More options for ${item.title}`}><Icon name="more" size={17} /></button></article>)}</div>
              </>}
              {activePage === "Tables & QR" && <><div className="table-count-control"><div><strong>Tables & QR codes</strong><span>Each table gets its own guest menu link.</span></div><label>Number of tables<input type="number" min={1} max={200} value={activeRestaurant.tableCount} onChange={(event) => { const count = Number(event.target.value); if (Number.isInteger(count) && count >= 1 && count <= 200) updateActiveRestaurant((restaurant) => ({ ...restaurant, tableCount: count })); }} /></label></div><div className="tables-grid">{Array.from({ length: activeRestaurant.tableCount }, (_, index) => <article className={`floor-table ${index % 4 !== 1 ? "floor-occupied" : ""}`} key={index}><span className="floor-table-icon"><Icon name="table" size={21} /></span><strong>Table {String(index + 1).padStart(2, "0")}</strong><span>{index % 4 === 1 ? "Available" : `${(index % 3) + 2} guests · ${index + 2} min`}</span><button onClick={() => setQrModal(String(index + 1).padStart(2, "0"))}><Icon name="qr" size={15} />View QR</button></article>)}</div></>}
              {activePage === "Restaurant settings" && <div className="settings-form"><label>Restaurant name<input value={activeRestaurant.name} onChange={(event) => updateActiveRestaurant((restaurant) => ({ ...restaurant, name: event.target.value }))} /></label><label>Public email<input defaultValue="hello@bloomandbirch.com" /></label><label>Phone number<input defaultValue="+1 (555) 012-3456" /></label><label>Restaurant address<input value={activeRestaurant.location} onChange={(event) => updateActiveRestaurant((restaurant) => ({ ...restaurant, location: event.target.value }))} /></label><label className="setting-toggle"><span><strong>Accept online orders</strong><small>Let guests scan, order, and pay from the table.</small></span><input type="checkbox" defaultChecked /></label><label className="setting-toggle"><span><strong>Table-side waiter calls</strong><small>Let guests ask your team for a little help.</small></span><input type="checkbox" defaultChecked /></label></div>}
            </section>
          )}

          {sectionCards[activePage] && <section className="section-cards">{sectionCards[activePage].map((card) => <article className="panel section-card" key={card.title}><span className="section-card-icon"><Icon name={card.icon} size={19} /></span><p>{card.title}</p><strong>{card.metric}</strong><small>{card.subtitle}</small></article>)}</section>}

          {(activePage === "Customers" || activePage === "Team" || activePage === "Payments" || activePage === "Reviews" || activePage === "Platform admin") && (
            <section className="panel full-panel details-panel">
              <div className="panel-header"><div><h2>{activePage === "Customers" ? "Your regulars" : activePage === "Team" ? "Your wonderful people" : activePage === "Payments" ? "Recent transactions" : activePage === "Reviews" ? "Lovely things your guests said" : "Your restaurants"}</h2><p>A little more detail to help you stay in the loop.</p></div><button className="secondary-button compact-button" onClick={() => setNotice(`${activePage} report downloaded.`)}><Icon name="download" size={16} />Export</button></div>
              {activePage === "Customers" && <div className="simple-list">{[["SP", "Sophie Parker", "sophie.parker@email.com", "12 visits", "Regular"], ["MC", "Marcus Chen", "marcus.chen@email.com", "8 visits", "Regular"], ["AH", "Amara Hassan", "amara.h@email.com", "5 visits", "New friend"], ["JW", "Jordan Williams", "j.williams@email.com", "4 visits", "New friend"]].map((guest) => <div className="simple-row" key={guest[0]}><span className="guest-avatar">{guest[0]}</span><div><strong>{guest[1]}</strong><small>{guest[2]}</small></div><span className="simple-meta">{guest[3]}</span><span className="review-tag">{guest[4]}</span></div>)}</div>}
              {activePage === "Team" && <div className="simple-list">{[["AR", "Alex Rivera", "Floor manager", "On shift"], ["JL", "Jamie Lee", "Head chef", "On shift"], ["AM", "Avery Morgan", "Server", "On shift"], ["KP", "Kai Patel", "Server", "Off today"]].map((member) => <div className="simple-row" key={member[0]}><span className="guest-avatar">{member[0]}</span><div><strong>{member[1]}</strong><small>{member[2]}</small></div><span className="simple-meta">{member[3]}</span><span className={`status-pill ${member[3] === "On shift" ? "status-ready" : "status-served"}`}><i />{member[3]}</span></div>)}</div>}
              {activePage === "Payments" && <div className="simple-list">{[["Garden Margherita & more", "Today, 12:42 PM", "$68.50", "Paid"], ["Sunday Truffle Pasta", "Today, 12:18 PM", "$48.00", "Paid"], ["Table 08 · Split payment", "Today, 11:56 AM", "$32.50", "Paid"], ["Honeycomb Cheesecake & more", "Today, 11:24 AM", "$74.00", "Paid"]].map((payment) => <div className="payment-row" key={payment[0]}><span className="payment-icon"><Icon name="wallet" size={17} /></span><div><strong>{payment[0]}</strong><small>{payment[1]}</small></div><strong>{payment[2]}</strong><span className="review-tag">{payment[3]}</span></div>)}</div>}
              {activePage === "Reviews" && <div className="simple-list">{[["EC", "Evelyn C.", "★★★★★", "“The Sunday truffle pasta is a reason to come back all on its own. The team made us feel right at home.”"], ["TW", "Theo W.", "★★★★★", "“Such a lovely little spot. We ordered from the QR menu and everything arrived fresh and beautifully presented.”"], ["MB", "Mia B.", "★★★★☆", "“Wonderful food and the kindest staff. The garden lemonade was an unexpected delight!”"]].map((review) => <div className="review-row" key={review[1]}><span className="guest-avatar">{review[0]}</span><div><div className="review-head"><strong>{review[1]}</strong><span>{review[2]}</span></div><p>{review[3]}</p></div><button className="text-link" onClick={() => setNotice(`Reply to ${review[1]} is ready to write.`)}>Reply <Icon name="arrow" size={14} /></button></div>)}</div>}
              {activePage === "Platform admin" && <div className="simple-list">{[["BB", "Bloom & Birch", "Portland, OR · 2 locations", "Active"], ["SC", "Sunday Club", "Brooklyn, NY · 1 location", "Active"], ["GN", "Greenhouse Kitchen", "Austin, TX · 3 locations", "Active"], ["TS", "The Slow Table", "Seattle, WA · 1 location", "Trial"]].map((restaurant) => <div className="simple-row" key={restaurant[0]}><span className="guest-avatar">{restaurant[0]}</span><div><strong>{restaurant[1]}</strong><small>{restaurant[2]}</small></div><span className="simple-meta">{restaurant[3]}</span><span className="review-tag">{restaurant[3]}</span></div>)}</div>}
            </section>
          )}

          <footer className="page-footer"><span>Made for the people who make the food. <span>♥</span></span><span>Need a hand? <button onClick={() => visitPage("Reviews")}>We’re right here <Icon name="arrow" size={13} /></button></span></footer>
        </div>
      </section>

      {notice && <div className="toast" role="status"><span className="toast-check"><Icon name="check" size={14} /></span>{notice}<button aria-label="Dismiss message" onClick={() => setNotice("")}><Icon name="close" size={15} /></button></div>}

      {showNewOrder && <div className="modal-backdrop" role="presentation" onClick={() => setShowNewOrder(false)}><section className="new-order-modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading" onClick={(event) => event.stopPropagation()}><button className="modal-close" aria-label="Close dialog" onClick={() => setShowNewOrder(false)}><Icon name="close" /></button><span className="modal-icon"><Icon name="receipt" size={22} /></span><h2 id="modal-heading">Start a lovely new order</h2><p>Choose how this guest would like to order.</p><div className="order-type-list"><button onClick={() => { setShowNewOrder(false); setNotice("Dine-in order started. Choose a table to continue."); }}><span><Icon name="table" size={18} /></span><div><strong>Dine in</strong><small>Start an order for a table</small></div><Icon name="chevron" size={17} /></button><button onClick={() => { setShowNewOrder(false); setNotice("Takeaway order started."); }}><span><Icon name="menu" size={18} /></span><div><strong>Takeaway</strong><small>A guest is picking up their order</small></div><Icon name="chevron" size={17} /></button></div><button className="modal-cancel" onClick={() => setShowNewOrder(false)}>Maybe later</button></section></div>}

      {showMenuModal && <div className="guest-modal-backdrop" onClick={() => setShowMenuModal(false)}><section className="menu-setup-modal" role="dialog" aria-modal="true" aria-labelledby="menu-setup-heading" onClick={(event) => event.stopPropagation()}>
        <button className="guest-modal-close" onClick={() => setShowMenuModal(false)} aria-label="Close"><Icon name="close" size={18} /></button>
        <span className="guest-section-eyebrow">MAKE IT YOURS</span><h2 id="menu-setup-heading">Add a menu</h2><p>Create a menu for a service, day, or occasion. Guests will be able to choose it from their table.</p>
        <label className="menu-name-field">Menu name<input autoFocus value={newMenuName} onChange={(event) => setNewMenuName(event.target.value)} placeholder="e.g. Happy hour" /></label>
        <fieldset className="menu-category-options"><legend>Include categories</legend>{menuCategoryNames.map((category) => <label key={category}><input type="checkbox" checked={newMenuCategories.includes(category)} onChange={(event) => setNewMenuCategories((current) => event.target.checked ? [...current, category] : current.filter((value) => value !== category))} /><span>{category}</span></label>)}</fieldset>
        <button className="guest-primary-button" onClick={addMenuCollection}>Create menu <span>Save</span></button>
      </section></div>}

      {qrModal && <div className="qr-sheet-backdrop" onClick={() => setQrModal(null)}><section className="qr-sheet" role="dialog" aria-modal="true" aria-labelledby="qr-sheet-heading" onClick={(event) => event.stopPropagation()}>
        <button className="qr-sheet-close" aria-label="Close QR codes" onClick={() => setQrModal(null)}><Icon name="close" size={18} /></button>
        <div className="qr-sheet-head"><div><span className="qr-sheet-eyebrow">READY FOR YOUR TABLES</span><h2 id="qr-sheet-heading">{qrModal === "all" ? "Your table QR codes" : `Table ${qrModal} QR code`}</h2><p>Guests scan the code to open your menu and order from their table.</p>{qrUsesLocalhost && <p className="qr-local-warning">This QR points to localhost, which your phone can’t reach. Set NEXT_PUBLIC_APP_URL to your public website URL (or this computer’s Wi-Fi IP) and restart the app.</p>}</div><div className="qr-sheet-actions">{qrModal !== "all" && <button className="secondary-button qr-print-button" onClick={() => window.print()}>Print this code</button>}{qrModal === "all" && <button className="secondary-button qr-print-button" onClick={() => window.print()}>Print all codes</button>}{qrModal !== "all" && <button className="primary-button qr-print-button" onClick={() => downloadQrCode(qrModal)}><Icon name="download" size={15} />Download QR</button>}</div></div>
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
