export const restaurantStorageKey = "savor-demo-restaurants";

export const menuCategoryNames = ["Starters", "Mains", "Desserts", "Drinks"] as const;
export type MenuCategory = (typeof menuCategoryNames)[number];

export type MenuCollection = {
  id: string;
  name: string;
  categories: MenuCategory[];
};

export type RestaurantSetup = {
  id: string;
  name: string;
  location: string;
  tableCount: number;
  menus: MenuCollection[];
};

export const initialRestaurants: RestaurantSetup[] = [
  {
    id: "bloom-birch",
    name: "Bloom & Birch",
    location: "Downtown · Portland",
    tableCount: 12,
    menus: [
      { id: "all-day", name: "All day", categories: [...menuCategoryNames] },
      { id: "weekend-brunch", name: "Weekend brunch", categories: ["Starters", "Mains", "Drinks"] },
      { id: "drinks", name: "Drinks", categories: ["Drinks"] },
    ],
  },
  {
    id: "sunday-club",
    name: "Sunday Club",
    location: "Brooklyn · New York",
    tableCount: 16,
    menus: [
      { id: "sunday-supper", name: "Sunday supper", categories: [...menuCategoryNames] },
      { id: "cocktails", name: "Cocktails & drinks", categories: ["Drinks"] },
    ],
  },
  {
    id: "greenhouse-kitchen",
    name: "Greenhouse Kitchen",
    location: "East Side · Austin",
    tableCount: 20,
    menus: [
      { id: "breakfast", name: "Breakfast", categories: ["Starters", "Drinks"] },
      { id: "lunch", name: "Lunch", categories: ["Starters", "Mains", "Drinks"] },
      { id: "dinner", name: "Dinner", categories: [...menuCategoryNames] },
    ],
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
    if (isRestaurantSetupList(parsed)) return parsed;
    console.error("Saved restaurant setup has an invalid shape; using demo defaults.");
  } catch (error) {
    console.error("Could not read the saved restaurant setup; using demo defaults.", error);
  }

  return initialRestaurants;
}

export function saveRestaurantSetups(restaurants: RestaurantSetup[]) {
  window.localStorage.setItem(restaurantStorageKey, JSON.stringify(restaurants));
}
