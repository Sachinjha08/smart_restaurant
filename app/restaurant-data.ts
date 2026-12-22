export const restaurantStorageKey = "savor-demo-restaurants";

export const menuCategoryNames = ["Starters", "Mains", "Desserts", "Drinks"] as const;
export type MenuCategory = (typeof menuCategoryNames)[number];

export type MenuCollection = {
  id: string;
  name: string;
  categories: MenuCategory[];
};

export type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  emoji: string;
  tag?: string;
  options?: string[];
};

export const defaultMenuItems: MenuItem[] = [
  { id: 101, name: "Crispy Masala Fries", description: "Golden fries tossed with house masala and served with mint mayo.", price: 149, category: "Starters", emoji: "🍟", tag: "Guest favorite" },
  { id: 102, name: "Chilli Paneer", description: "Crisp paneer, peppers and onion in a tangy Indo-Chinese sauce.", price: 229, category: "Starters", emoji: "🧀", tag: "Popular", options: ["Extra spicy", "Less spicy"] },
  { id: 103, name: "Tandoori Paneer Tikka", description: "Yogurt-marinated paneer charred in the tandoor with green chutney.", price: 259, category: "Starters", emoji: "🥘" },
  { id: 104, name: "Butter Paneer Masala", description: "Soft paneer in a velvety tomato and cashew gravy.", price: 289, category: "Mains", emoji: "🍛", tag: "House special" },
  { id: 105, name: "Dal Makhani", description: "Slow-cooked black lentils finished with butter and cream.", price: 249, category: "Mains", emoji: "🍲" },
  { id: 106, name: "Chicken Dum Biryani", description: "Fragrant basmati rice, warming spices and tender chicken.", price: 329, category: "Mains", emoji: "🍚", tag: "Bestseller" },
  { id: 107, name: "Gulab Jamun", description: "Two warm milk-solid dumplings with cardamom syrup.", price: 119, category: "Desserts", emoji: "🍮" },
  { id: 108, name: "Mango Kulfi", description: "Creamy Indian-style frozen dessert with ripe mango.", price: 139, category: "Desserts", emoji: "🍨" },
  { id: 109, name: "Sweet Lassi", description: "Chilled yogurt drink, lightly sweetened and topped with a pinch of cardamom.", price: 99, category: "Drinks", emoji: "🥛" },
  { id: 110, name: "Fresh Lime Soda", description: "Fresh lime, soda and your choice of sweet or salted.", price: 89, category: "Drinks", emoji: "🍋", options: ["Sweet", "Salted", "Half and half"] },
];

export type RestaurantSetup = {
  id: string;
  name: string;
  location: string;
  tableCount: number;
  menus: MenuCollection[];
  items: MenuItem[];
};

export const initialRestaurants: RestaurantSetup[] = [
  {
    id: "bloom-birch",
    name: "Your restaurant",
    location: "Add your restaurant address",
    tableCount: 1,
    menus: [
      { id: "all-day-sample", name: "All Day Menu", categories: ["Starters", "Mains", "Desserts", "Drinks"] },
      { id: "lunch-sample", name: "Lunch Specials", categories: ["Starters", "Mains", "Drinks"] },
      { id: "dessert-sample", name: "Desserts & Drinks", categories: ["Desserts", "Drinks"] },
    ],
    items: defaultMenuItems,
  },
];
function isMenuCollection(value: unknown): value is MenuCollection {
  if (!value || typeof value !== "object") return false;
  const menu = value as Record<string, unknown>;
  return (
    typeof menu.id === "string" &&
    typeof menu.name === "string" &&
    Array.isArray(menu.categories) &&
    menu.categories.every((category) => menuCategoryNames.includes(category as MenuCategory))
  );
}

function isRestaurantSetupList(value: unknown): value is RestaurantSetup[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const restaurant = entry as Record<string, unknown>;
      return (
        typeof restaurant.id === "string" &&
        typeof restaurant.name === "string" &&
        typeof restaurant.location === "string" &&
        typeof restaurant.tableCount === "number" &&
        Number.isInteger(restaurant.tableCount) &&
        restaurant.tableCount > 0 &&
        Array.isArray(restaurant.menus) &&
        restaurant.menus.every(isMenuCollection)
      );
    })
  );
}

export function readRestaurantSetups(): RestaurantSetup[] {
  const saved = window.localStorage.getItem(restaurantStorageKey);
  if (!saved) return initialRestaurants;

  try {
    const parsed: unknown = JSON.parse(saved);
    if (isRestaurantSetupList(parsed)) {
      const savedRestaurants = parsed
        .filter((restaurant) => restaurant.id !== "sunday-club" && restaurant.id !== "greenhouse-kitchen")
        .map((restaurant) => ({
          ...restaurant,
          menus: restaurant.menus.filter((menu) => !["all-day", "weekend-brunch", "drinks", "sunday-supper", "cocktails", "breakfast", "lunch", "dinner"].includes(menu.id)).length > 0
            ? restaurant.menus.filter((menu) => !["all-day", "weekend-brunch", "drinks", "sunday-supper", "cocktails", "breakfast", "lunch", "dinner"].includes(menu.id))
            : initialRestaurants[0].menus,
          items: Array.isArray((restaurant as RestaurantSetup).items) && (restaurant as RestaurantSetup).items.length > 0
            ? (restaurant as RestaurantSetup).items.filter((item) => item.id > 30)
            : defaultMenuItems,
        }));
      return savedRestaurants.length > 0 ? savedRestaurants : initialRestaurants;
    }
    console.error("Saved restaurant setup has an invalid shape; using an empty restaurant setup.");
  } catch (error) {
    console.error("Could not read the saved restaurant setup; using an empty restaurant setup.", error);
  }

  return initialRestaurants;
}

export function saveRestaurantSetups(restaurants: RestaurantSetup[]) {
  window.localStorage.setItem(restaurantStorageKey, JSON.stringify(restaurants));
}
