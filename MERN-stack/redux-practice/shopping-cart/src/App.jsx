
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} from "./features/cart/cartSlice";

import {
  addOrder,
  clearOrders,
} from "./features/orders/ordersSlice";

import {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from "./features/wishlist/wishlistSlice";

// Correct review import path
import {
  getProductReviews,
  addProductReview,
} from "./review/review.js";

import Profile from "./profile/profile.jsx";
import "./App.css";

function App() {
  const dispatch = useDispatch();

  // Redux states
  const cartItems = useSelector((state) => state.cart.items);
  const orders = useSelector((state) => state.orders.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  // Authentication
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("altheaStoreSession")
      ) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  // Profile
  const [showProfile, setShowProfile] = useState(false);

  // Products
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Product details
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Reviews
  const [productReviews, setProductReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Cart count
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Fetch products
  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Product loading failed");
        }
        return response.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to load products. Please try again.");
        setLoading(false);
      });
  }, []);

  // Load reviews
  useEffect(() => {
    if (selectedProduct) {
      setProductReviews(
        getProductReviews(selectedProduct.id)
      );
      setReviewRating(5);
      setReviewComment("");
    }
  }, [selectedProduct]);

  // Signup and Login
  const handleAuthentication = (e) => {
    e.preventDefault();
    setAuthMessage("");

    let savedAccount;

    try {
      savedAccount = JSON.parse(
        localStorage.getItem("altheaStoreAccount") || "null"
      );
    } catch {
      savedAccount = null;
    }

    if (authMode === "signup") {
      if (
        !authName.trim() ||
        !authEmail.trim() ||
        !authPassword.trim()
      ) {
        setAuthMessage("Please fill all fields.");
        return;
      }

      if (authPassword.length < 6) {
        setAuthMessage("Password must contain at least 6 characters.");
        return;
      }

      if (
        savedAccount &&
        savedAccount.email === authEmail.trim()
      ) {
        setAuthMessage("Account already exists. Please login.");
        return;
      }

      const newAccount = {
        name: authName.trim(),
        email: authEmail.trim(),
        password: authPassword,
      };

      localStorage.setItem(
        "altheaStoreAccount",
        JSON.stringify(newAccount)
      );

      const session = {
        name: newAccount.name,
        email: newAccount.email,
      };

      localStorage.setItem(
        "altheaStoreSession",
        JSON.stringify(session)
      );

      setUser(session);
      setAuthName("");
      setAuthEmail("");
      setAuthPassword("");
      setAuthMessage("Account created successfully!");
    } else {
      if (
        !savedAccount ||
        savedAccount.email !== authEmail.trim() ||
        savedAccount.password !== authPassword
      ) {
        setAuthMessage("Invalid email or password.");
        return;
      }

      const session = {
        name: savedAccount.name,
        email: savedAccount.email,
      };

      localStorage.setItem(
        "altheaStoreSession",
        JSON.stringify(session)
      );

      setUser(session);
      setAuthEmail("");
      setAuthPassword("");
      setAuthMessage("Login successful!");
    }
  };

  // Update Profile
  const handleUpdateProfile = (updatedUser) => {
    const updatedSession = {
      name: updatedUser.name,
      email: updatedUser.email,
    };

    localStorage.setItem(
      "altheaStoreSession",
      JSON.stringify(updatedSession)
    );

    let savedAccount = null;

    try {
      savedAccount = JSON.parse(
        localStorage.getItem("altheaStoreAccount") || "null"
      );
    } catch {
      savedAccount = null;
    }

    if (savedAccount) {
      localStorage.setItem(
        "altheaStoreAccount",
        JSON.stringify({
          ...savedAccount,
          ...updatedSession,
        })
      );
    }

    setUser(updatedSession);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("altheaStoreSession");
    setUser(null);
    setShowProfile(false);
    setAuthMessage("You have logged out successfully!");
  };

  // Categories
  const categories = [
    "all",
    ...new Set(products.map((product) => product.category)),
  ];

  // Search, filter and sorting
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = product.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "all" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  // Total amount
  const totalAmount = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Checkout
  const handleCheckout = () => {
    if (!user) {
      alert("Please login before placing an order!");
      return;
    }

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const newOrder = {
      id: Date.now(),
      items: cartItems.map((item) => ({ ...item })),
      total: totalAmount,
      date: new Date().toLocaleString(),
    };

    dispatch(addOrder(newOrder));
    dispatch(clearCart());

    alert("Order placed successfully!");
  };

  // Wishlist
  const handleWishlist = (product) => {
    const exists = wishlistItems.some(
      (item) => item.id === product.id
    );

    if (exists) {
      dispatch(removeFromWishlist(product.id));
    } else {
      dispatch(addToWishlist(product));
    }
  };

  // Close product details
  const closeProductDetails = () => {
    setSelectedProduct(null);
    setProductReviews([]);
  };

  // Submit review
  const handleSubmitReview = (e) => {
    e.preventDefault();

    if (!user) {
      alert("Please login to submit a review!");
      return;
    }

    if (!reviewComment.trim()) {
      alert("Please write your review first!");
      return;
    }

    const newReview = {
      rating: Number(reviewRating),
      comment: reviewComment.trim(),
      name: user.name,
    };

    addProductReview(selectedProduct.id, newReview);

    setProductReviews(
      getProductReviews(selectedProduct.id)
    );

    setReviewRating(5);
    setReviewComment("");

    alert("Review submitted successfully!");
  };

  return (
    <div className="app" id="home">

      {/* NAVIGATION */}
      <nav className="navbar">
        <a
          href="#home"
          className="logo"
          onClick={() => setShowProfile(false)}
        >
          Althea Store 🌸
        </a>

        <div className="nav-links">
          <a
            href="#home"
            onClick={() => setShowProfile(false)}
          >
            Home
          </a>

          <a
            href="#products"
            onClick={() => setShowProfile(false)}
          >
            Products
          </a>

          <a
            href="#wishlist"
            onClick={() => setShowProfile(false)}
          >
            Wishlist ❤️ ({wishlistItems.length})
          </a>

          <a
            href="#cart"
            onClick={() => setShowProfile(false)}
          >
            Cart 🛒 ({cartCount})
          </a>

          <a
            href="#orders"
            onClick={() => setShowProfile(false)}
          >
            Orders 📦
          </a>

          {user && (
            <button onClick={() => setShowProfile(true)}>
              My Account
            </button>
          )}
        </div>

        {user && (
          <div className="user-info">
            Welcome, {user.name} 💗
            <button onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </nav>

      <h1>My Shopping Cart 🛒</h1>

      {/* LOGIN AND SIGNUP */}
      {!user && (
        <section className="auth-section" id="authentication">
          <h2>
            {authMode === "login"
              ? "Welcome Back 💗"
              : "Create Account 🌸"}
          </h2>

          <div className="auth-tabs">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthMessage("");
              }}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthMessage("");
              }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthentication}>
            {authMode === "signup" && (
              <input
                type="text"
                placeholder="Enter your name"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Enter your email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Enter your password"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              required
            />

            <button type="submit">
              {authMode === "login"
                ? "Login"
                : "Create Account"}
            </button>
          </form>

          {authMessage && <p>{authMessage}</p>}
        </section>
      )}

      {/* PROFILE */}
      {showProfile && user && (
        <section id="account">
          <Profile
            user={user}
            onUpdate={handleUpdateProfile}
            onLogout={handleLogout}
          />
        </section>
      )}

      {/* PRODUCTS */}
      <section id="products">
        <h2>Available Products</h2>

        <div className="filters">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="default">Default Sorting</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {loading && <p>Loading products...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="products">
            {filteredProducts.length === 0 ? (
              <p>No products found!</p>
            ) : (
              filteredProducts.map((product) => {
                const isWishlisted = wishlistItems.some(
                  (item) => item.id === product.id
                );

                return (
                  <div className="product-card" key={product.id}>
                    <img
                      src={product.image}
                      alt={product.title}
                      className="product-image"
                      onClick={() => setSelectedProduct(product)}
                    />

                    <h3>{product.title}</h3>
                    <p>₹{product.price.toFixed(2)}</p>

                    <p>
                      ⭐ {product.rating?.rate ?? "N/A"} / 5
                    </p>

                    <button
                      onClick={() => setSelectedProduct(product)}
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => dispatch(addToCart(product))}
                    >
                      Add to Cart
                    </button>

                    <button
                      className="wishlist-btn"
                      onClick={() => handleWishlist(product)}
                    >
                      {isWishlisted ? "❤️ Remove" : "♡ Wishlist"}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* PRODUCT DETAILS AND REVIEWS */}
      {selectedProduct && (
        <div
          className="modal-overlay"
          onClick={closeProductDetails}
        >
          <div
            className="product-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={closeProductDetails}
            >
              ✕
            </button>

            <img
              src={selectedProduct.image}
              alt={selectedProduct.title}
              className="modal-image"
            />

            <div className="modal-info">
              <h2>{selectedProduct.title}</h2>
              <p>{selectedProduct.category}</p>

              <h3>₹{selectedProduct.price.toFixed(2)}</h3>

              <p>
                ⭐ {selectedProduct.rating?.rate ?? "N/A"} / 5
                {" "}({selectedProduct.rating?.count ?? 0} API reviews)
              </p>

              <p>{selectedProduct.description}</p>

              <button
                onClick={() => {
                  dispatch(addToCart(selectedProduct));
                  closeProductDetails();
                }}
              >
                Add to Cart 🛒
              </button>
            </div>

            {/* CUSTOMER REVIEWS */}
            <div className="reviews-section">
              <h3>Customer Reviews ⭐</h3>

              <form onSubmit={handleSubmitReview}>
                <label>Give your rating:</label>

                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      style={{
                        color:
                          star <= reviewRating ? "#f5a623" : "#aaa",
                        background: "none",
                        border: "none",
                        fontSize: "26px",
                        cursor: "pointer",
                      }}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <textarea
                  placeholder="Write your experience..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows="3"
                  required
                />

                <button type="submit">
                  Submit Review ✨
                </button>
              </form>

              <div className="review-list">
                <h4>What customers say:</h4>

                {productReviews.length === 0 ? (
                  <p>No customer reviews yet. Be the first!</p>
                ) : (
                  productReviews.map((review) => (
                    <div className="review-card" key={review.id}>
                      <p>{review.name || "Customer"}</p>

                      <p className="review-stars">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </p>

                      <p>{review.comment}</p>
                      <small>{review.date}</small>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WISHLIST */}
      <section className="wishlist-section" id="wishlist">
        <h2>My Wishlist ❤️</h2>

        {wishlistItems.length === 0 ? (
          <p>Your wishlist is empty!</p>
        ) : (
          <>
            {wishlistItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <span>
                  {item.title || item.name} - ₹{item.price}
                </span>

                <button
                  onClick={() =>
                    dispatch(removeFromWishlist(item.id))
                  }
                >
                  Remove
                </button>

                <button
                  onClick={() => dispatch(addToCart(item))}
                >
                  Add to Cart
                </button>
              </div>
            ))}

            <button
              className="clear-btn"
              onClick={() => dispatch(clearWishlist())}
            >
              Clear Wishlist
            </button>
          </>
        )}
      </section>

      {/* CART */}
      <section className="cart-section" id="cart">
        <h2>My Cart 🛍️ ({cartCount} items)</h2>

        {cartItems.length === 0 ? (
          <p>Your cart is empty!</p>
        ) : (
          cartItems.map((item) => (
            <div className="cart-item" key={item.id}>
              <span>
                {item.title || item.name} - ₹{item.price} × {item.quantity}
              </span>

              <div className="cart-actions">
                <button
                  onClick={() => dispatch(decreaseQuantity(item.id))}
                >
                  -
                </button>

                <button
                  onClick={() => dispatch(increaseQuantity(item.id))}
                >
                  +
                </button>

                <button
                  onClick={() => dispatch(removeFromCart(item.id))}
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}

        <h3>Total Amount: ₹{totalAmount.toFixed(2)}</h3>

        <button
          className="checkout-btn"
          onClick={handleCheckout}
          disabled={cartItems.length === 0}
        >
          Checkout
        </button>

        <button
          className="clear-btn"
          onClick={() => dispatch(clearCart())}
          disabled={cartItems.length === 0}
        >
          Clear Cart
        </button>
      </section>

      {/* ORDERS */}
      <section className="orders-section" id="orders">
        <h2>My Orders 📦</h2>

        {orders.length === 0 ? (
          <p>No orders placed yet.</p>
        ) : (
          <>
            {orders.map((order) => (
              <div className="order-card" key={order.id}>
                <h3>Order #{order.id}</h3>
                <p>Date: {order.date}</p>

                {order.items.map((item) => (
                  <p key={item.id}>
                    {item.title || item.name} × {item.quantity}
                    {" — ₹"}
                    {(item.price * item.quantity).toFixed(2)}
                  </p>
                ))}

                <strong>
                  Total: ₹{order.total.toFixed(2)}
                </strong>
              </div>
            ))}

            <button
              className="clear-btn"
              onClick={() => dispatch(clearOrders())}
            >
              Clear Order History
            </button>
          </>
        )}
      </section>

      <footer>
        <p>Made with ❤️ by Althea | Althea Store 🌸</p>
      </footer>

    </div>
  );
}

export default App;
