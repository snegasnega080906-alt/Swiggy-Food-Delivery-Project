
const API = `http://${window.location.hostname}:3000/api`;

let foods = [];
let cart = [];
let selectedCategory = "All";

async function loadFoods() {
  const container = document.getElementById("food-list");

  try {
    const response = await fetch(`${API}/foods`);
    if (!response.ok) throw new Error("Could not load menu");

    foods = await response.json();
    renderFoods(foods);
  } catch (error) {
    container.innerHTML = "<p>Menu unavailable. Please try again.</p>";
    console.error(error);
  }
}

function renderFoods(items) {
  const container = document.getElementById("food-list");

  if (!items.length) {
    container.innerHTML = "<p>No food items found.</p>";
    return;
  }

  container.innerHTML = items.map(food => `
    <article class="food-card">
      <img src="${food.image}" alt="${food.name}"
           onerror="this.src='https://placehold.co/600x400?text=Food'">
      <div class="food-info">
        <h3>${food.name}</h3>
        <p>${food.description}</p>
        <div class="food-meta">
          <strong>₹${food.price}</strong>
          <button class="add-btn" onclick="addToCart(${food.id})">
            + Add
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function filterCategory(category, button) {
  selectedCategory = category;

  document.querySelectorAll(".category").forEach(item => {
    item.classList.remove("active");
  });

  button.classList.add("active");
  searchFood();
}

function searchFood() {
  const query = document.getElementById("search").value.toLowerCase();

  const filtered = foods.filter(food => {
    const matchesCategory =
      selectedCategory === "All" || food.category === selectedCategory;

    const matchesSearch =
      food.name.toLowerCase().includes(query) ||
      food.description.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  renderFoods(filtered);
}

function addToCart(id) {
  const food = foods.find(item => item.id === id);
  if (!food) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...food, quantity: 1 });
  }

  updateCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(food => food.id === id);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(food => food.id !== id);
  }

  updateCart();
}

function updateCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  document.getElementById("cart-count").textContent = totalItems;
  document.getElementById("cart-total").textContent = `₹${totalPrice}`;

  const container = document.getElementById("cart-items");

  if (!cart.length) {
    container.innerHTML = "<p>Your cart is empty. Explore our menu!</p>";
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <small>₹${item.price} each</small>
        </div>
        <div class="quantity">
          <button onclick="changeQuantity(${item.id}, -1)">−</button>
          <span>${item.quantity}</span>
          <button onclick="changeQuantity(${item.id}, 1)">+</button>
        </div>
      </div>
    `).join("");
  }
}

function toggleCart() {
  document.getElementById("cart-panel").classList.toggle("open");
  document.getElementById("overlay").classList.toggle("show");
}

async function placeOrder() {
  const message = document.getElementById("order-message");

  if (!cart.length) {
    message.textContent = "Please add food items first.";
    return;
  }

  const button = document.querySelector(".checkout-btn");
  button.disabled = true;
  button.textContent = "Placing order...";

  try {
    const response = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map(item => ({
          foodId: item.id,
          quantity: item.quantity
        }))
      })
    });

    const result = await response.json();

    if (!response.ok) throw new Error(result.error || "Order failed");

    message.textContent =
      `Order placed successfully! Order ID: ${result.orderId}`;

    cart = [];
    updateCart();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Place Order →";
  }
}

loadFoods();
updateCart();
