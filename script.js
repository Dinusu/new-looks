function addToCart(name, price) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.push({
    name: name,
    price: price,
    qty: 1
  });

  localStorage.setItem("cart", JSON.stringify(cart));
  alert("Added To Cart");
}

function isLoggedIn() {
  return localStorage.getItem("isLoggedIn") === "true";
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function viewProduct(name) {
  const productUrl = `product.html?product=${encodeURIComponent(name)}`;

  if (isLoggedIn()) {
    window.location.href = productUrl;
  } else {
    window.location.href =
      `login.html?redirect=${encodeURIComponent(productUrl)}`;
  }
}

async function submitSignup() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!validateAuthFields([name, email, password])) {
    alert("Please enter your name, email, and password.");
    return;
  }

  let data;
  try {
    const response = await fetch("http://localhost:5000/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        password
      })
    });

    data = await response.json();
  } catch (error) {
    const users = getStoredUsers();
    const existingUser = users.find(u => u.email === email);

    if (existingUser) {
      alert("A user with this email already exists.");
      return;
    }

    users.push({ name, email, password });
    saveStoredUsers(users);
    data = { success: true, message: "Signup Success (local fallback)" };
  }

  alert(data.message || "Signup complete.");

  if (data.success) {
    const redirect = getQueryParam("redirect") || "index.html";
    window.location.href = `login.html?redirect=${encodeURIComponent(redirect)}`;
  }
}

async function submitLogin() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!validateAuthFields([email, password])) {
    alert("Please enter your email and password.");
    return;
  }

  let data;
  try {
    const response = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    data = await response.json();
  } catch (error) {
    const users = getStoredUsers();
    const user = users.find(
      u => u.email === email && u.password === password
    );

    data = user
      ? { success: true, message: "Login Success (local fallback)", user }
      : { success: false, message: "Invalid Email or Password" };
  }

  alert(data.message || "Login failed.");

  if (!data.success) {
    return;
  }

  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("loggedInEmail", email);
  if (data.user && data.user.name) {
    localStorage.setItem("loggedInName", data.user.name);
  }
  const redirect = getQueryParam("redirect") || "index.html";
  window.location.href = redirect;
}

function getStoredUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveStoredUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function validateAuthFields(fields) {
  return fields.every(field => field && field.trim().length > 0);
}

function ensureLoggedIn(redirectUrl) {
  if (!isLoggedIn()) {
    window.location.href =
      `login.html?redirect=${encodeURIComponent(redirectUrl)}`;
  }
}
