# MongoDB setup

The customer and order API uses the official MongoDB Node.js driver. Add these private variables to the project's `.env` file:

```dotenv
MONGODB_URI=mongodb+srv://smart_restaurant:12321@<cluster-host>/?retryWrites=true&w=majority
MONGODB_DB_NAME=smart_restaurant
```

Use a MongoDB Atlas connection string or a reachable local MongoDB URI. Keep the URI private and restart `npm run dev` after changing `.env`.

The app creates `customers` and `orders` collections on first use. Customers are matched by restaurant and mobile number. An order and customer visit are recorded when the guest proceeds to the UPI payment screen. The payment status remains `unverified` because this app does not receive payment gateway confirmation.
