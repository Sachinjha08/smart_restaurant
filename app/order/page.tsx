"use client";

import { useEffect, useMemo, useState } from "react";
import {
  initialRestaurants,
  readRestaurantSetups,
  type RestaurantSetup,
} from "../restaurant-data";

type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  emoji: string;
  tag?: string;
  options?: string[];
};

type CartLine = { item: MenuItem; quantity: number; portion: string; options: string[]; note: string };

const menu: MenuItem[] = [
  { id: 1, name: "Garden Margherita", description: "Wood-fired tomatoes, fior di latte, basil & our very good olive oil.", price: 18, category: "Mains", emoji: "🍕", tag: "A house favorite", options: ["Extra basil", "Gluten-free base", "Add stracciatella"] },
  { id: 2, name: "Sunday Truffle Pasta", description: "Fresh pappardelle, wild mushrooms, parmesan & a little truffle.", price: 24, category: "Mains", emoji: "🍝", tag: "So loved", options: ["Extra parmesan", "Gluten-free pasta", "Add grilled chicken"] },
  { id: 3, name: "Sesame Salmon Bowl", description: "Miso-glazed salmon, crunchy greens, brown rice & sesame.", price: 22, category: "Mains", emoji: "🍣", tag: "Gluten-friendly", options: ["Extra avocado", "Brown rice", "Dressing on the side"] },
  { id: 4, name: "Little Gem Caesar", description: "Crisp little gem lettuce, sourdough crumbs & creamy anchovy dressing.", price: 14, category: "Starters", emoji: "🥗", options: ["Dressing on the side", "Add grilled chicken", "No croutons"] },
  { id: 5, name: "Burrata & Stone Fruit", description: "Creamy burrata, ripe peaches, garden mint & toasted sourdough.", price: 16, category: "Starters", emoji: "🍑", tag: "Seasonal" },
  { id: 6, name: "Honeycomb Cheesecake", description: "Vanilla bean cheesecake, local honeycomb & a little sea salt.", price: 12, category: "Desserts", emoji: "🍰", tag: "Save a little room" },
  { id: 7, name: "Garden Lemonade", description: "Freshly squeezed lemons, garden mint & just enough sweetness.", price: 7, category: "Drinks", emoji: "🍋", tag: "House-made" },
  { id: 8, name: "Rosemary Iced Tea", description: "Slow-steeped black tea, rosemary syrup & a squeeze of lemon.", price: 6, category: "Drinks", emoji: "🧋" },
];

function money(amount: number) {
  return `$${amount.toFixed(2)}`;
}

export default function GuestOrderPage() {
  const [category, setCategory] = useState("Everything");
  const [restaurants, setRestaurants] = useState(initialRestaurants);
  const [restaurantId, setRestaurantId] = useState(initialRestaurants[0].id);
  const [selectedMenuId, setSelectedMenuId] = useState(initialRestaurants[0].menus[0].id);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [portion, setPortion] = useState("Full");
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [specialRequest, setSpecialRequest] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [reward, setReward] = useState(false);
  const [paymentMode, setPaymentMode] = useState<"Full" | "Split">("Full");
  const [tipKind, setTipKind] = useState<"percent" | "amount">("percent");
  const [tipValue, setTipValue] = useState(0);
  const [splitCount, setSplitCount] = useState(2);
  const [tableNumber, setTableNumber] = useState("08");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const table = params.get("table");
    const requestedRestaurant = params.get("restaurant");
    const setups = readRestaurantSetups();
    const restaurant: RestaurantSetup =
      setups.find((entry) => entry.id === requestedRestaurant) ?? setups[0];
    setRestaurants(setups);
    setRestaurantId(restaurant.id);
    setSelectedMenuId(restaurant.menus[0]?.id ?? "");
    if (table && /^\d{1,2}$/.test(table)) {
      setTableNumber(table.padStart(2, "0"));
    }
  }, []);

  const activeRestaurant = restaurants.find((entry) => entry.id === restaurantId) ?? restaurants[0];
  const activeMenu = activeRestaurant.menus.find((entry) => entry.id === selectedMenuId) ?? activeRestaurant.menus[0];
  const categories = activeMenu ? ["Everything", ...activeMenu.categories] : ["Everything"];
  const activeMenuItems = activeMenu
    ? menu.filter((item) => activeMenu.categories.includes(item.category as (typeof activeMenu.categories)[number]))
    : [];
  const visibleMenu = category === "Everything" ? activeMenuItems : activeMenuItems.filter((item) => item.category === category);
  const itemCount = cart.reduce((total, line) => total + line.quantity, 0);
  const subtotal = useMemo(() => cart.reduce((total, line) => total + line.item.price * (line.portion === "Half" ? 0.6 : 1) * line.quantity, 0), [cart]);
  const tipAmount = tipKind === "percent" ? subtotal * tipValue / 100 : tipValue;
  const estimatedTotal = subtotal * 1.085 + tipAmount;

  function addToCart(item: MenuItem, chosenPortion: string, options: string[] = [], note = "", count = 1) {
    setCart((current) => [...current, ...Array.from({ length: count }, () => ({ item, quantity: 1, portion: chosenPortion, options, note }))]);
  }

  function updateQuantity(index: number, change: number) {
    setCart((current) => current.flatMap((line, lineIndex) => {
      if (lineIndex !== index) return [line];
      if (line.quantity + change <= 0) return [];
      return [{ ...line, quantity: line.quantity + change }];
    }));
  }

  function startCustomizing(item: MenuItem) {
    setSelectedItem(item);
    setPortion("Full");
    setSelectedOptions([]);
    setSpecialRequest("");
  }

  function finishCheckout() {
    setCheckoutDone(true);
    setCart([]);
    setCartOpen(false);
  }

  function browseMoreDishes() {
    setCartOpen(false);
    window.setTimeout(() => document.getElementById("our-menu")?.scrollIntoView({ behavior: "smooth" }), 0);
  }

  return (
    <main className="guest-page">
      <header className="guest-topbar">
        <a className="guest-brand" href="#top"><span className="guest-brand-mark">{activeRestaurant.name.slice(0, 1).toLowerCase()}.</span><span>{activeRestaurant.name}</span></a>
        <div className="guest-table-label"><span className="open-dot" /> DINING IN <i>·</i> TABLE {tableNumber}</div>
        <button className="guest-cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${itemCount} items`}><span>My order</span><span className="guest-cart-count">{itemCount}</span></button>
      </header>

      <section className="guest-hero" id="top">
        <div className="guest-hero-art"><div className="hero-art-circle" /><span className="hero-art-sun" /><span className="hero-art-flower">✿</span><span className="hero-art-leaf">⌁</span><span className="hero-art-leaf leaf-two">⌁</span><span className="hero-art-caption">made with a little love</span></div>
        <div className="guest-hero-copy">
          <div className="guest-eyebrow"><span /> FRESH FROM {activeRestaurant.name.toUpperCase()}</div>
          <h1>Something lovely<br />is <em>on the menu.</em></h1>
          <p>Thoughtful ingredients, familiar favorites, and a table saved just for you.</p>
          <a className="browse-menu-link" href="#our-menu">Take a look <span>↓</span></a>
        </div>
        <div className="guest-meta"><span><i>⌖</i> Portland, Oregon</span><span><i>◷</i> Open until 10 pm</span><span className="guest-rating">★★★★★ <b>4.9</b> (328)</span></div>
      </section>

      <section className="guest-menu-section" id="our-menu">
        <div className="guest-menu-heading">
          <div><span className="guest-section-eyebrow">A LITTLE SOMETHING FOR EVERYONE</span><h2>Our menu<span>.</span></h2></div>
          <p>Everything is made with care.<br />Please let us know about any allergies.</p>
        </div>
        {activeRestaurant.menus.length > 1 && <div className="guest-menu-choices" aria-label="Choose a menu">{activeRestaurant.menus.map((restaurantMenu) => <button key={restaurantMenu.id} className={restaurantMenu.id === activeMenu?.id ? "guest-menu-choice-active" : ""} onClick={() => { setSelectedMenuId(restaurantMenu.id); setCategory("Everything"); }}>{restaurantMenu.name}</button>)}</div>}
        <div className="guest-category-tabs" role="tablist" aria-label="Menu categories">{categories.map((name) => <button key={name} role="tab" aria-selected={category === name} className={category === name ? "guest-tab-active" : ""} onClick={() => setCategory(name)}>{name}</button>)}</div>
        <div className="guest-menu-grid">
          {visibleMenu.map((item, index) => (
            <article className={`guest-menu-card menu-card-${index % 4}`} key={item.id}>
              <button className="guest-item-image" onClick={() => startCustomizing(item)} aria-label={`Customize ${item.name}`}><span>{item.emoji}</span>{item.tag && <i>{item.tag}</i>}</button>
              <div className="guest-item-info"><div className="guest-item-copy"><h3>{item.name}</h3><p>{item.description}</p></div><div className="guest-item-bottom"><strong>{money(item.price)}</strong><button onClick={() => item.options ? startCustomizing(item) : addToCart(item, "Full")} aria-label={`Add ${item.name} to your order`}><span>+</span><span className="guest-add-full">Add to order</span></button></div></div>
            </article>
          ))}
        </div>
      </section>

      <section className="guest-perks">
        <div className="guest-perk-card perk-wifi"><span className="perk-icon">⌁</span><div><span className="guest-section-eyebrow">SETTLE IN, STAY A WHILE</span><h3>Our Wi-Fi is on us.</h3><p>Connect to <strong>BloomAndBirch_Guest</strong><br />Password: <strong>somethinglovely</strong></p></div><span className="perk-decor">⌁</span></div>
        <div className="guest-perk-card perk-play"><span className="perk-icon">✿</span><div><span className="guest-section-eyebrow">A LITTLE TABLE-SIDE FUN</span><h3>Fancy a little treat?</h3><p>Pick a flower and we might have<br />a sweet surprise for your next visit.</p><button onClick={() => setReward(true)}>{reward ? "You won 10% off next time! ✨" : "Pick your lucky flower"} <span>→</span></button></div><span className="perk-decor">✿</span></div>
      </section>

      <footer className="guest-footer"><a className="guest-brand" href="#top"><span className="guest-brand-mark">{activeRestaurant.name.slice(0, 1).toLowerCase()}.</span><span>{activeRestaurant.name}</span></a><span>Thoughtful food, made with love. <i>♥</i></span><button onClick={() => setWaiterCalled(true)}>Need a hand? Just ask <span>→</span></button></footer>

      <button className="waiter-fab" onClick={() => { setWaiterCalled(true); window.setTimeout(() => setWaiterCalled(false), 3500); }}><span>✿</span>{waiterCalled ? "On the way!" : "Call your server"}</button>
      {itemCount > 0 && <button className="mobile-order-bar" onClick={() => setCartOpen(true)}><span>View your order · {itemCount} item{itemCount === 1 ? "" : "s"}</span><strong>{money(subtotal)}</strong></button>}

      {selectedItem && <div className="guest-modal-backdrop" onClick={() => setSelectedItem(null)}><section className="customize-modal" role="dialog" aria-modal="true" aria-labelledby="customize-heading" onClick={(event) => event.stopPropagation()}>
        <button className="guest-modal-close" onClick={() => setSelectedItem(null)} aria-label="Close"><span>×</span></button><div className="customize-emoji">{selectedItem.emoji}</div><span className="guest-section-eyebrow">{selectedItem.category.toUpperCase()} · MADE WITH CARE</span><h2 id="customize-heading">{selectedItem.name}</h2><p>{selectedItem.description}</p>
        <div className="portion-picker"><strong>Make it just right</strong><div>{["Half", "Full"].map((size) => <button key={size} className={portion === size ? "portion-active" : ""} onClick={() => setPortion(size)}>{size}<span>{size === "Half" ? money(selectedItem.price * .6) : money(selectedItem.price)}</span></button>)}</div></div>
        {selectedItem.options && <div className="options-picker"><strong>A little extra? <span>Totally optional</span></strong>{selectedItem.options.map((option) => <label key={option}><span>{option}</span><input type="checkbox" checked={selectedOptions.includes(option)} onChange={(event) => setSelectedOptions((current) => event.target.checked ? [...current, option] : current.filter((value) => value !== option))} /></label>)}</div>}
        <label className="special-request">Something we should know?<textarea rows={2} placeholder="Allergies, little adjustments, anything at all..." value={specialRequest} onChange={(event) => setSpecialRequest(event.target.value)} /></label>
        <button className="guest-primary-button" onClick={() => { addToCart(selectedItem, portion, selectedOptions, specialRequest.trim()); setSelectedItem(null); }}>Add to your order <span>{money(selectedItem.price * (portion === "Half" ? .6 : 1))}</span></button>
      </section></div>}

      {cartOpen && <div className="guest-modal-backdrop" onClick={() => setCartOpen(false)}><section className="cart-modal" role="dialog" aria-modal="true" aria-labelledby="cart-heading" onClick={(event) => event.stopPropagation()}>
        <button className="guest-modal-close" onClick={() => setCartOpen(false)} aria-label="Close"><span>×</span></button><span className="guest-section-eyebrow">A LITTLE SOMETHING DELICIOUS</span><h2 id="cart-heading">Your order<span>.</span></h2><p className="cart-table-note"><span className="open-dot" /> DINING IN · TABLE {tableNumber}</p>
        {cart.length === 0 ? <div className="cart-empty"><span>🍋</span><strong>Your table is ready for something lovely.</strong><p>Take a peek at the menu and add a favorite.</p><button onClick={() => setCartOpen(false)}>Back to the menu</button></div> : <><div className="cart-lines">{cart.map((line, index) => <article className="cart-line" key={`${line.item.id}-${index}`}><span>{line.item.emoji}</span><div><strong>{line.item.name}</strong><small>{line.portion} portion · {money(line.item.price * (line.portion === "Half" ? .6 : 1))}{line.options.length ? ` · ${line.options.join(", ")}` : ""}{line.note ? ` · Note: ${line.note}` : ""}</small></div><div className="quantity-control"><button onClick={() => updateQuantity(index, -1)} aria-label="Remove one">−</button><span>{line.quantity}</span><button onClick={() => updateQuantity(index, 1)} aria-label="Add one">+</button></div></article>)}</div><div className="cart-summary"><button className="cart-add-dishes" onClick={browseMoreDishes}>＋ Add more dishes</button><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Hospitality & tax</span><span>{money(subtotal * 0.085)}</span></div><div className="payment-choice"><span>How are you paying?</span><div>{(["Full", "Split"] as const).map((mode) => <button key={mode} className={paymentMode === mode ? "payment-choice-active" : ""} onClick={() => setPaymentMode(mode)}>{mode === "Full" ? "All together" : "Split bill"}</button>)}</div></div>{paymentMode === "Split" && <label className="split-count-control"><span>Split between</span><span><input type="number" min={2} max={100} value={splitCount} onChange={(event) => { const count = Number(event.target.value); if (Number.isInteger(count) && count >= 2 && count <= 100) setSplitCount(count); }} /> people</span></label>}<div className="tip-choice"><span>Leave a little tip? <small>Optional</small></span><div>{[0, 10, 15, 20].map((tip) => <button key={tip} className={tipKind === "percent" && tipValue === tip ? "tip-active" : ""} onClick={() => { setTipKind("percent"); setTipValue(tip); }}>{tip === 0 ? "No tip" : `${tip}%`}</button>)}</div><label className="custom-tip-input"><span>Custom %</span><input type="number" min={0} max={100} step="any" value={tipKind === "percent" && ![0, 10, 15, 20].includes(tipValue) ? tipValue : ""} placeholder="%" onChange={(event) => { setTipKind("percent"); setTipValue(Math.max(0, Number(event.target.value) || 0)); }} /></label><label className="custom-tip-input"><span>Custom amount</span><input type="number" min={0} step="0.01" value={tipKind === "amount" ? tipValue || "" : ""} placeholder="$" onChange={(event) => { setTipKind("amount"); setTipValue(Math.max(0, Number(event.target.value) || 0)); }} /></label></div><div className="cart-total"><span>{paymentMode === "Split" ? `Each person's share (${splitCount})` : "Estimated total"}</span><strong>{money(estimatedTotal / (paymentMode === "Split" ? splitCount : 1))}</strong></div><button onClick={finishCheckout}>Pay at the table <span>{paymentMode === "Split" ? `Your share · ${money(estimatedTotal / splitCount)}` : "Continue"} →</span></button><small>Demo checkout only — no payment will be taken.</small></div></>}
      </section></div>}

      {checkoutDone && <div className="guest-modal-backdrop"><section className="checkout-success" role="dialog" aria-modal="true" aria-labelledby="checkout-heading"><span className="success-flower">✿</span><span className="guest-section-eyebrow">THAT WAS EASY</span><h2 id="checkout-heading">Thank you, lovely.</h2><p>Your demo order has been sent to the kitchen. Your receipt is ready whenever you are.</p><div className="receipt-detail"><span>Table</span><strong>08</strong><span>Payment</span><strong>Pay at the table</strong></div><button className="guest-primary-button" onClick={() => setCheckoutDone(false)}>Back to the menu <span>Done</span></button></section></div>}
    </main>
  );
}
