
import { configureStore } from "@reduxjs/toolkit";

import cartReducer from "../features/cart/cartSlice";
import ordersReducer from "../features/orders/ordersSlice";
import wishlistReducer from "../features/wishlist/wishlistSlice";

import {
  persistStore,
  persistReducer,
} from "redux-persist";

// Browser Local Storage adapter
const storage = {
  getItem: (key) => {
    return Promise.resolve(localStorage.getItem(key));
  },

  setItem: (key, value) => {
    localStorage.setItem(key, value);
    return Promise.resolve(value);
  },

  removeItem: (key) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

// Persistence configuration
const persistConfig = {
  storage,
};

// Separate persistence for each reducer
const persistedCartReducer = persistReducer(
  { ...persistConfig, key: "cart" },
  cartReducer
);

const persistedOrdersReducer = persistReducer(
  { ...persistConfig, key: "orders" },
  ordersReducer
);

const persistedWishlistReducer = persistReducer(
  { ...persistConfig, key: "wishlist" },
  wishlistReducer
);

// Configure Redux Store
export const store = configureStore({
  reducer: {
    cart: persistedCartReducer,
    orders: persistedOrdersReducer,
    wishlist: persistedWishlistReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/FLUSH",
          "persist/REHYDRATE",
          "persist/PAUSE",
          "persist/PERSIST",
          "persist/PURGE",
          "persist/REGISTER",
        ],
      },
    }),
});

// Persistor
export const persistor = persistStore(store);
