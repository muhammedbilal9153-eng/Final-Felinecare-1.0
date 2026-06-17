const cursorGlow = document.querySelector(".cursor-glow");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const revealItems = document.querySelectorAll(".reveal");
const cartCountItems = document.querySelectorAll(".cart-count");
const cartStorageKey = "felinecare-cart";

const readCart = () => {
  try {
    return JSON.parse(localStorage.getItem(cartStorageKey)) || [];
  } catch {
    return [];
  }
};

const writeCart = (cart) => {
  localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  updateCartCount();
};

const updateCartCount = () => {
  const count = readCart().reduce((total, item) => total + item.quantity, 0);
  cartCountItems.forEach((item) => {
    item.textContent = String(count);
  });
};

window.addEventListener("pointermove", (event) => {
  if (!cursorGlow) return;
  cursorGlow.style.setProperty("--x", `${event.clientX}px`);
  cursorGlow.style.setProperty("--y", `${event.clientY}px`);
});

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

document.querySelectorAll(".add-to-cart, .buy-now").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (!card) return;

    const product = {
      id: card.dataset.id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      quantity: 1
    };
    const cart = readCart();
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push(product);
    }

    writeCart(cart);

    if (button.classList.contains("buy-now")) {
      window.location.href = "cart.html";
      return;
    }

    const originalText = button.textContent;
    button.textContent = "Added";
    setTimeout(() => {
      button.textContent = originalText;
    }, 900);
  });
});

const renderCart = () => {
  const cartItems = document.querySelector("#cart-items");
  const subtotalEl = document.querySelector("#cart-subtotal");
  const totalEl = document.querySelector("#cart-total");
  if (!cartItems || !subtotalEl || !totalEl) return;

  const cart = readCart();
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = cart.length > 0 ? 5 : 0;

  cartItems.innerHTML = cart.length
    ? cart.map((item) => `
      <div class="cart-item">
        <div>
          <h3>${item.name}</h3>
          <p>$${item.price} x ${item.quantity}</p>
        </div>
        <button class="button ghost remove-cart-item" type="button" data-id="${item.id}">Remove</button>
      </div>
    `).join("")
    : "<p>Your cart is empty. Add products from the shop page.</p>";

  subtotalEl.textContent = `$${subtotal}`;
  totalEl.textContent = `$${subtotal + delivery}`;

  document.querySelectorAll(".remove-cart-item").forEach((button) => {
    button.addEventListener("click", () => {
      const nextCart = readCart().filter((item) => item.id !== button.dataset.id);
      writeCart(nextCart);
      renderCart();
    });
  });
};

const clearCartButton = document.querySelector("#clear-cart");
if (clearCartButton) {
  clearCartButton.addEventListener("click", () => {
    writeCart([]);
    renderCart();
  });
}

document.querySelectorAll("form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = form.querySelector("button");
    if (!button) return;
    const originalText = button.textContent;
    button.textContent = "Request Sent";
    button.disabled = true;
    if (form.classList.contains("checkout-form")) {
      writeCart([]);
      renderCart();
    }
    setTimeout(() => {
      button.textContent = originalText;
      button.disabled = false;
      form.reset();
    }, 1800);
  });
});

updateCartCount();
renderCart();
