
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const foods = [
  {
    id: 1,
    name: "Signature Margherita Pizza",
    category: "Pizza",
    price: 249,
    description: "Classic cheese, fresh basil and tomato.",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700"
  },
  {
    id: 2,
    name: "Smoky BBQ Burger",
    category: "Burger",
    price: 199,
    description: "Juicy patty with smoky BBQ sauce.",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700"
  },
  {
    id: 3,
    name: "Royal Chicken Biryani",
    category: "Biryani",
    price: 299,
    description: "Aromatic basmati rice and rich spices.",
    image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=700"
  },
  {
    id: 4,
    name: "Creamy Alfredo Pasta",
    category: "Pizza",
    price: 229,
    description: "Creamy white sauce with herbs.",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=700"
  },
  {
    id: 5,
    name: "Chocolate Lava Cake",
    category: "Dessert",
    price: 149,
    description: "Warm chocolate cake with a molten centre.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700"
  },
  {
    id: 6,
    name: "Fresh Mango Shake",
    category: "Drinks",
    price: 99,
    description: "Refreshing mango shake made for summer.",
    image: "https://images.unsplash.com/photo-1546173159-315724a31696?w=700"
  },
  {
    id: 7,
    name: "Crispy Chicken Burger",
    category: "Burger",
    price: 179,
    description: "Crispy chicken with fresh lettuce.",
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=700"
  },
  {
    id: 8,
    name: "Veg Dum Biryani",
    category: "Biryani",
    price: 199,
    description: "Traditional dum-cooked vegetable biryani.",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=700"
  },
  {
    id: 9,
    name: "Strawberry Cheesecake",
    category: "Dessert",
    price: 159,
    description: "Creamy cheesecake with strawberry topping.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=700"
  }
];

const orders = [];

// Server health check
app.get("/health", (req, res) => {
  res.json({
    status: "UP",
    application: "BiteRoute API",
    timestamp: new Date().toISOString()
  });
});

// Get all food items
app.get("/api/foods", (req, res) => {
  res.json(foods);
});

// Get food by ID
app.get("/api/foods/:id", (req, res) => {
  const food = foods.find(item => item.id === Number(req.params.id));

  if (!food) {
    return res.status(404).json({ error: "Food item not found" });
  }

  res.json(food);
});

// Place order
app.post("/api/orders", (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Order must contain food items" });
  }

  let orderItems = [];
  let totalAmount = 0;

  for (const item of items) {
    const food = foods.find(f => f.id === Number(item.foodId));
    const quantity = Number(item.quantity);

    if (!food || !Number.isInteger(quantity) ||
        quantity < 1 || quantity > 20) {
      return res.status(400).json({ error: "Invalid order item or quantity" });
    }

    orderItems.push({
      foodId: food.id,
      name: food.name,
      price: food.price,
      quantity
    });

    totalAmount += food.price * quantity;
  }

  const order = {
    orderId: "BR-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    items: orderItems,
    totalAmount,
    status: "CONFIRMED",
    createdAt: new Date().toISOString()
  };

  orders.push(order);

  console.log("New order:", order.orderId);

  res.status(201).json(order);
});

// Get order by ID
app.get("/api/orders/:orderId", (req, res) => {
  const order = orders.find(
    item => item.orderId === req.params.orderId
  );

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  res.json(order);
});

// Get all orders (demo/admin API)
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`BiteRoute API running on port ${PORT}`);
});
