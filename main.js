// Initialize Firebase - ensure you add your actual config in your project as needed
const firebaseConfig = {
  apiKey: "AIzaSyCpePZnlXTdeAqoY3LTfWXWsZhYpHmeevk",
  authDomain: "shahostore312.firebaseapp.com",
  projectId: "shahostore312",
  storageBucket: "shahostore312.appspot.com",
  messagingSenderId: "459752560962",
  appId: "1:459752560962:web:5dd038b94cd666f60fd0db",
  measurementId: "G-F61N1DCFBV"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

window.onload = function () {
  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const forgotForm = document.getElementById("forgotForm");
  const forgotLink = document.getElementById("forgotLink");
  const logoutBtn = document.getElementById("logoutBtn");
  const dashboardBtn = document.getElementById("dashboardNav");
  const accountBtn = document.getElementById("accountBtn");
  const cartBtn = document.getElementById("cartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const closeReviewsBtn = document.getElementById("closeReviewsBtn");
  const closePaymentBtn = document.getElementById("closePaymentBtn");
  const closeAccountBtn = document.getElementById("closeAccountBtn");
  const dashboardCloseBtn = document.getElementById("dashboardCloseBtn");

  // Event bindings
  loginTab.onclick = () => setTab("login");
  registerTab.onclick = () => setTab("register");
  forgotLink.onclick = (e) => {
    e.preventDefault();
    setTab("forgot");
  };

  loginForm.onsubmit = loginSubmit;
  registerForm.onsubmit = registerSubmit;
  forgotForm.onsubmit = forgotSubmit;

  logoutBtn.onclick = logout;

  dashboardBtn.onclick = (e) => {
    e.preventDefault();
    document.getElementById("dashboardModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderDashboard();
  };
  dashboardCloseBtn.onclick = () => {
    document.getElementById("dashboardModal").classList.add("hidden");
    document.body.style.overflow = "auto";
  };

  accountBtn.onclick = () => {
    document.getElementById("accountModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderAccount();
  };
  closeAccountBtn.onclick = () => {
    document.getElementById("accountModal").classList.add("hidden");
    document.body.style.overflow = "auto";
  };

  cartBtn.onclick = () => {
    document.getElementById("cartModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderCart();
  };
  closeCartBtn.onclick = () => {
    document.getElementById("cartModal").classList.add("hidden");
    document.body.style.overflow = "auto";
  };

  closeReviewsBtn.onclick = () => {
    document.getElementById("reviewsModal").classList.add("hidden");
    document.body.style.overflow = "auto";
  };

  closePaymentBtn.onclick = () => {
    document.getElementById("paymentModal").classList.add("hidden");
    document.body.style.overflow = "auto";
  };

  // Firebase Auth state listener
  auth.onAuthStateChanged((user) => {
    if (user) {
      localStorage.setItem("shaho_user", user.email);
      showSite();
    } else {
      localStorage.removeItem("shaho_user");
      showAuth();
    }
  });

  setTab("login");
  renderProducts();

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => renderProducts(e.target.value));
  }
};

function clearErrors() {
  document.getElementById("loginError").textContent = "";
  document.getElementById("registerError").textContent = "";
  document.getElementById("forgotMsg").textContent = "";
}

function setTab(tab) {
  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const forgotForm = document.getElementById("forgotForm");

  loginTab.classList.toggle("active", tab === "login");
  registerTab.classList.toggle("active", tab === "register");

  loginForm.classList.toggle("hidden", tab !== "login");
  registerForm.classList.toggle("hidden", tab !== "register");
  forgotForm.classList.toggle("hidden", tab !== "forgot");

  clearErrors();
}

// REGISTER using Firebase Auth
async function registerSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;
  const confirm = document.getElementById("registerConfirm").value;

  if (!name || !email || !password || !confirm) {
    document.getElementById("registerError").textContent = "All fields are required.";
    return;
  }

  if (password.length < 8) {
    document.getElementById("registerError").textContent = "Password must be at least 8 characters.";
    return;
  }

  if (password !== confirm) {
    document.getElementById("registerError").textContent = "Passwords do not match.";
    return;
  }

  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    // Update user profile with display name
    await userCredential.user.updateProfile({ displayName: name });
    
    // Save user data to Firestore
    await db.collection('users').doc(userCredential.user.uid).set({
      name: name,
      email: email,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      lastLogin: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    clearErrors();
    setTab("login");
  } catch (error) {
    document.getElementById("registerError").textContent = error.message;
  }
}

// LOGIN using Firebase Auth
async function loginSubmit(e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    
    // Update last login time
    await db.collection('users').doc(userCredential.user.uid).update({
      lastLogin: firebase.firestore.FieldValue.serverTimestamp()
    });
    
    clearErrors();
    showSite();
  } catch (error) {
    document.getElementById("loginError").textContent = error.message;
  }
}

// PASSWORD RESET using Firebase Auth
async function forgotSubmit(e) {
  e.preventDefault();

  const email = document.getElementById("forgotEmail").value.trim();

  try {
    await auth.sendPasswordResetEmail(email);
    const msgDiv = document.getElementById("forgotMsg");
    msgDiv.style.color = "green";
    msgDiv.textContent = "Password reset email sent!";
  } catch (error) {
    document.getElementById("forgotMsg").textContent = error.message;
  }
}

// LOGOUT using Firebase Auth
async function logout() {
  await auth.signOut();
  localStorage.removeItem("shaho_user");
  showAuth();
}

// Shows login/register screen
function showAuth() {
  document.getElementById("authScreen").classList.remove("hidden");
  document.getElementById("siteScreen").classList.add("hidden");
  setTab("login");
  clearErrors();
  updateCartCount();
}

// Shows main site after login
function showSite() {
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("siteScreen").classList.remove("hidden");
  renderProducts();
  renderUserBox();
  updateCartCount();
}

// Shows logged-in user info
function renderUserBox() {
  const user = auth.currentUser;
  const userBox = document.getElementById("userBox");
  if (user) {
    userBox.style.display = "flex";
    document.getElementById("userWelcome").textContent = `Welcome, ${user.displayName || user.email}`;
  } else {
    userBox.style.display = "none";
  }
}

window.cart = [];

function updateCartCount() {
  const count = window.cart.reduce((acc, item) => acc + item.qty, 0);
  document.getElementById("cart-count").textContent = count;
}

// UPDATED: Enhanced addToCart with Firebase integration
window.addToCart = async function (idx) {
  const product = window.products[idx];
  const user = auth.currentUser;
  
  if (!user) {
    alert('Please login to add items to cart');
    return;
  }

  const existing = window.cart.find((item) => item.name === product.name);
  if (existing) {
    existing.qty++;
  } else {
    window.cart.push({ ...product, qty: 1 });
  }

  // Save cart action to Firebase
  try {
    await db.collection('cart_actions').add({
      userId: user.uid,
      userEmail: user.email,
      userName: user.displayName || user.email,
      productName: product.name,
      productPrice: product.price,
      productCategory: product.category,
      action: 'added_to_cart',
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      quantity: existing ? existing.qty : 1
    });
    
    console.log('Cart action saved to Firebase');
  } catch (error) {
    console.error('Error saving cart action:', error);
  }

  updateCartCount();
  renderCart();
  alert(`${product.name} added to cart.`);
};

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  if (!cartItems || !cartTotal) return;

  cartItems.innerHTML = "";
  let total = 0;

  if (window.cart.length === 0) {
    cartItems.innerHTML = "<li>Your cart is empty.</li>";
    cartTotal.textContent = "0.00";
    return;
  }

  window.cart.forEach((item, idx) => {
    total += item.price * item.qty;
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="cart-item-name">${item.name}</span>
      <span class="cart-item-qty">x${item.qty}</span>
      <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
      <button class="remove-btn" onclick="removeFromCart(${idx})">Delete</button>
    `;
    cartItems.appendChild(li);
  });

  cartTotal.textContent = total.toFixed(2);

  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) {
    checkoutBtn.onclick = () => openPaymentModal(total);
  }
}

window.removeFromCart = function (idx) {
  window.cart.splice(idx, 1);
  updateCartCount();
  renderCart();
};

window.showReviews = function (productName) {
  const reviews = window.productReviews?.[productName] || [];
  let html = `<h4>${productName} Reviews</h4>`;
  if (reviews.length === 0) {
    html += "<p>No reviews yet.</p>";
  } else {
    html += reviews
      .map(
        (r) =>
          `<div style="margin:8px 0;">
        <strong>${r.user}</strong> <span style="color:#ffe066;">${"★".repeat(r.rating)}</span><br>
        ${r.text}
      </div>`
      )
      .join("");
  }
  document.getElementById("reviewsBody").innerHTML = html;
  document.getElementById("reviewsModal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
};

window.scrollToProducts = function () {
  const section = document.getElementById("products");
  if (section) section.scrollIntoView({ behavior: "smooth" });
};

// UPDATED: Enhanced Dashboard with Firebase data
async function renderDashboard() {
  const user = auth.currentUser;
  if (!user) {
    alert('Please login to view dashboard');
    return;
  }

  const dashboardBody = document.querySelector('#dashboardModal .modal-content');
  if (!dashboardBody) {
    alert('Dashboard modal not found');
    return;
  }

  dashboardBody.innerHTML = '<p>Loading dashboard data...</p>';

  try {
    // Get user's orders
    const ordersSnapshot = await db.collection('orders')
      .where('userId', '==', user.uid)
      .orderBy('orderDate', 'desc')
      .limit(10)
      .get();

    // Get user's cart actions
    const cartActionsSnapshot = await db.collection('cart_actions')
      .where('userId', '==', user.uid)
      .orderBy('timestamp', 'desc')
      .limit(10)
      .get();

    let dashboardHTML = `
      <h3>Your Dashboard</h3>
      <div style="margin: 20px 0;">
        <h4>Recent Orders (${ordersSnapshot.size})</h4>
    `;

    if (ordersSnapshot.empty) {
      dashboardHTML += '<p>No orders yet.</p>';
    } else {
      dashboardHTML += '<ul style="max-height: 200px; overflow-y: auto; list-style: none; padding: 0;">';
      ordersSnapshot.forEach(doc => {
        const order = doc.data();
        const date = order.orderDate ? order.orderDate.toDate().toLocaleDateString() : 'Unknown';
        dashboardHTML += `
          <li style="margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 5px; background: #f9f9f9;">
            <strong>Order ID:</strong> ${doc.id}<br>
            <strong>Date:</strong> ${date}<br>
            <strong>Total:</strong> $${order.totalAmount}<br>
            <strong>Items:</strong> ${order.items.length} item(s)<br>
            <strong>Status:</strong> ${order.status}
          </li>
        `;
      });
      dashboardHTML += '</ul>';
    }

    dashboardHTML += `
        <h4>Recent Cart Activity (${cartActionsSnapshot.size})</h4>
    `;

    if (cartActionsSnapshot.empty) {
      dashboardHTML += '<p>No cart activity yet.</p>';
    } else {
      dashboardHTML += '<ul style="max-height: 150px; overflow-y: auto; list-style: none; padding: 0;">';
      cartActionsSnapshot.forEach(doc => {
        const action = doc.data();
        const date = action.timestamp ? action.timestamp.toDate().toLocaleDateString() : 'Unknown';
        dashboardHTML += `
          <li style="margin: 5px 0; padding: 5px; border-bottom: 1px solid #eee;">
            <strong>${action.productName}</strong> - ${date} - Qty: ${action.quantity}
          </li>
        `;
      });
      dashboardHTML += '</ul>';
    }

    dashboardHTML += '</div>';
    dashboardBody.innerHTML = dashboardHTML;

  } catch (error) {
    console.error('Error loading dashboard:', error);
    dashboardBody.innerHTML = '<p>Error loading dashboard data. Please try again.</p>';
  }
}

// UPDATED: Enhanced Account page with Firebase data
async function renderAccount() {
  const accountModal = document.getElementById('accountModal');
  const accountBody = document.getElementById('accountBody');
  if (!accountModal || !accountBody) return;

  const user = auth.currentUser;
  if (!user) {
    accountBody.innerHTML = '<p>Please log in to view your account details.</p>';
    return;
  }

  accountBody.innerHTML = '<p>Loading account data...</p>';

  try {
    // Get user's recent orders
    const ordersSnapshot = await db.collection('orders')
      .where('userId', '==', user.uid)
      .orderBy('orderDate', 'desc')
      .limit(5)
      .get();

    let accountHTML = `
      <h4>Welcome, ${user.displayName || user.email}</h4>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Member since:</strong> ${user.metadata.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'Unknown'}</p>
      
      <h5>Your Recent Orders</h5>
    `;

    if (ordersSnapshot.empty) {
      accountHTML += '<p>No orders yet. Start shopping!</p>';
    } else {
      accountHTML += '<div style="max-height: 300px; overflow-y: auto;">';
      ordersSnapshot.forEach(doc => {
        const order = doc.data();
        const date = order.orderDate ? order.orderDate.toDate().toLocaleDateString() : 'Unknown';
        
        accountHTML += `
          <div style="margin: 15px 0; padding: 15px; border: 1px solid #ddd; border-radius: 8px; background: #f9f9f9;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <strong>Order #${doc.id.substring(0, 8)}</strong>
              <span style="color: #666;">${date}</span>
            </div>
            <p><strong>Total:</strong> $${order.totalAmount.toFixed(2)}</p>
            <p><strong>Status:</strong> <span style="color: green;">${order.status}</span></p>
            <details style="margin-top: 10px;">
              <summary style="cursor: pointer; font-weight: bold;">View Items (${order.items.length})</summary>
              <ul style="margin: 10px 0; padding-left: 20px;">
        `;
        
        order.items.forEach(item => {
          accountHTML += `<li>${item.name} x${item.quantity} - $${item.subtotal.toFixed(2)}</li>`;
        });
        
        accountHTML += `
              </ul>
            </details>
          </div>
        `;
      });
      accountHTML += '</div>';
    }

    accountBody.innerHTML = accountHTML;
  } catch (error) {
    console.error('Error loading account data:', error);
    accountBody.innerHTML = `
      <h4>Welcome, ${user.displayName || user.email}</h4>
      <p>Email: ${user.email}</p>
      <p>Error loading order history. Please try again later.</p>
    `;
  }
}

window.products = [
  {
    name: "iPhone 14 Pro",
    price: 999,
    image: "mobile1.jpg",
    category: "Mobiles",
    desc: "Powerful chip and top camera system.",
  },
  {
    name: "iPhone 16 Pro",
    price: 1100,
    image: "16pro.jpg",
    category: "Mobiles",
    desc: "Buy iPhone 16 Pro Max 256GB Desert Titanium - Apple ",
  },
  {
    name: "s24 Ultra",
    price: 980,
    image: "s242.jpg",
    category: "Mobiles",
    desc: "Powerful chip and top camera system.",
  },
  {
    name: "Samsung Galaxy 23",
    price: 849,
    image: "galaxy1.jpg",
    category: "Mobiles",
    desc: "Great Android experience with fast performance.",
  },
  {
    name: "HP Pro M2",
    price: 1200,
    image: "laptop1.jpg",
    category: "Laptops",
    desc: "Super powerful and sleek HP laptop.",
  },
  {
    name: "Dell XPS 15",
    price: 1299,
    image: "laptop2.jpg",
    category: "Laptops",
    desc: "Great for work and design professionals.",
  },
  {
    name: "Cool T-Shirt",
    price: 25,
    image: "t-shirt.jpg",
    category: "Clothes",
    desc: "100% cotton, stylish and comfortable.",
  },
  {
    name: "Winter Jacket",
    price: 99,
    image: "t-shirt2.jpeg",
    category: "Clothes",
    desc: "Warm and cozy jacket for cold weather.",
  },
  {
    name: "Wireless Headphones",
    price: 199,
    image: "head.jpg",
    category: "Accessories",
    desc: "Noise-cancelling, long battery life.",
  },
  {
    name: "Smart Watch",
    price: 149,
    image: "smartwatch.jpg",
    category: "Accessories",
    desc: "Track your fitness and notifications.",
  },
  {
    name: "Huawei Nova 11",
    price: 699,
    image: "mob3.jpg",
    category: "Mobiles",
    desc: "Huawei Nova 11: Stunning design, advanced camera, and long battery.",
  },
  {
    name: "Huawei P60 Pro",
    price: 899,
    image: "mob4.jpg",
    category: "Mobiles",
    desc: "Flagship performance and fast charging.",
  },
  {
    name: "Huawei Mate 50",
    price: 499,
    image: "mob5.jpg",
    category: "Mobiles",
    desc: "Premium build and 5G connectivity.",
  },
];

function renderProducts(filter = "") {
  const container = document.getElementById("products");
  if (!container) return;
  const grid = container.querySelector(".products-grid");
  if (!grid) return;

  grid.innerHTML = "";

  const filteredProducts = filter
    ? window.products.filter(
        (p) =>
          p.name.toLowerCase().includes(filter.toLowerCase()) ||
          p.desc.toLowerCase().includes(filter.toLowerCase())
      )
    : window.products;

  filteredProducts.forEach((product, idx) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-image" style="cursor:pointer;">
        <img src="/${product.image}" alt="${product.name}" />
        <div class="product-badge">${product.category}</div>
      </div>
      <div class="product-info">
        <h3 class="product-name" style="cursor:pointer;">${product.name}</h3>
        <p class="product-description">${product.desc}</p>
        <div class="price">$${product.price}</div>
        <button class="buy-button" onclick="addToCart(${idx})">Add to Cart</button>
        <button class="review-button" onclick="showReviews('${product.name}')">Reviews</button>
      </div>
    `;

    // Add click listeners to open details modal on image or product name click
    if (typeof openProductDetails === 'function') {
      card.querySelector(".product-image").addEventListener("click", () => openProductDetails(idx));
      card.querySelector(".product-name").addEventListener("click", () => openProductDetails(idx));
    }

    grid.appendChild(card);
  });
}

function openPaymentModal() {
  const paymentModal = document.getElementById("paymentModal");
  const orderSummary = document.getElementById("orderSummary");
  const orderTotal = document.getElementById("orderTotal");

  orderSummary.innerHTML = "";
  let total = 0;

  window.cart.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.name} x${item.qty} - $${(item.price * item.qty).toFixed(2)}`;
    orderSummary.appendChild(li);
    total += item.price * item.qty;
  });

  orderTotal.textContent = total.toFixed(2);
  paymentModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";

  renderPayPalButtons(total);
}

// UPDATED: Enhanced PayPal integration with Firebase
function renderPayPalButtons(amount) {
  const container = document.getElementById("paypal-button-container");
  container.innerHTML = "";

  if (window.paypal) {
    window.paypal.Buttons({
      style: {
        layout: "horizontal",
        color: "gold",
        shape: "pill",
        label: "paypal",
      },
      createOrder: function (data, actions) {
        return actions.order.create({
          purchase_units: [
            {
              amount: { value: amount.toFixed(2) },
            },
          ],
        });
      },
      onApprove: async function (data, actions) {
        try {
          const details = await actions.order.capture();
          const user = auth.currentUser;
          
          if (!user) {
            alert('Please login to complete purchase');
            return;
          }
          
          // Save order to Firebase
          const orderData = {
            userId: user.uid,
            userEmail: user.email,
            userName: user.displayName || user.email,
            paypalOrderId: data.orderID,
            paypalPayerId: details.payer.payer_id,
            totalAmount: amount,
            currency: 'USD',
            items: window.cart.map(item => ({
              name: item.name,
              price: item.price,
              quantity: item.qty,
              category: item.category,
              subtotal: item.price * item.qty
            })),
            status: 'completed',
            paymentMethod: 'paypal',
            orderDate: firebase.firestore.FieldValue.serverTimestamp(),
            shippingStatus: 'pending'
          };

          await db.collection('orders').add(orderData);
          
          // Also track this as a sales event
          await db.collection('sales_events').add({
            userId: user.uid,
            userEmail: user.email,
            totalAmount: amount,
            itemCount: window.cart.length,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            paymentMethod: 'paypal'
          });

          alert(`Payment completed! Thanks, ${details.payer.name.given_name}!`);
          window.cart = [];
          updateCartCount();
          renderCart();
          closePaymentModal();
          
        } catch (error) {
          console.error('Error saving order:', error);
          alert('Payment completed but there was an issue saving your order. Please contact support.');
        }
      },
      onError: function (err) {
        alert(`Payment failed: ${err}`);
      },
    }).render("#paypal-button-container");
  }
}

function closePaymentModal() {
  document.getElementById("paymentModal").classList.add("hidden");
  document.body.style.overflow = "auto";
}
