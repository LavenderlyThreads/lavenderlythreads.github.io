/* Lavenderly Threads storefront prototype */
(function () {
  var STORAGE = {
    cart: "lavenderly.cart",
    wish: "lavenderly.wishlist",
    user: "lavenderly.user",
    orders: "lavenderly.orders",
    sold: "lavenderly.sold"
  };

  var SHIP_THRESHOLD = 50;
  var SHIP_FEE = 8;

  var DEMO_ACCOUNTS = [
    { id: "g-ada", name: "Ada Moreau", email: "ada.moreau@gmail.com", color: "#6b4a7c" },
    { id: "g-june", name: "June Ellison", email: "june.ellison@gmail.com", color: "#8a4d62" },
    { id: "g-rio", name: "Rio Bennett", email: "rio.bennett@gmail.com", color: "#3d5a40" }
  ];

  var state = {
    era: "all",
    category: "all",
    size: "all",
    query: "",
    sort: "featured",
    cart: [],
    wish: [],
    user: null,
    orders: [],
    soldIds: [],
    checkout: { step: 1, mode: null, shipping: {} },
    activeProduct: null
  };

  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function money(n) {
    return "$" + n.toFixed(2);
  }

  function catalog() {
    return window.LT_CATALOG.map(function (item) {
      var copy = Object.assign({}, item);
      if (state.soldIds.indexOf(item.id) !== -1) copy.sold = true;
      return copy;
    });
  }

  function findProduct(id) {
    return catalog().filter(function (p) { return p.id === id; })[0];
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      els.toast.classList.remove("is-on");
    }, 2200);
  }

  function persist() {
    saveJSON(STORAGE.cart, state.cart);
    saveJSON(STORAGE.wish, state.wish);
    saveJSON(STORAGE.sold, state.soldIds);
    if (state.user) saveJSON(STORAGE.user, state.user);
    else localStorage.removeItem(STORAGE.user);
    saveJSON(STORAGE.orders, state.orders);
  }

  function hydrate() {
    state.cart = loadJSON(STORAGE.cart, []);
    state.wish = loadJSON(STORAGE.wish, []);
    state.user = loadJSON(STORAGE.user, null);
    state.orders = loadJSON(STORAGE.orders, []);
    state.soldIds = loadJSON(STORAGE.sold, []);
    state.cart = state.cart.filter(function (id) {
      var p = findProduct(id);
      return p && !p.sold;
    });
  }

  function matchesCategory(product) {
    if (state.category === "all") return true;
    if (state.category === "sets") {
      return product.category === "sets" || product.category === "outerwear";
    }
    return product.category === state.category;
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    var list = catalog().filter(function (p) {
      if (state.era !== "all" && p.era !== state.era) return false;
      if (!matchesCategory(p)) return false;
      if (state.size !== "all" && p.size !== state.size) return false;
      if (!q) return true;
      var hay = [p.name, p.description, p.eraLabel, p.categoryLabel, p.fabric, p.tags.join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return list;
  }

  function cartSubtotal() {
    return state.cart.reduce(function (sum, id) {
      var p = findProduct(id);
      return sum + (p ? p.price : 0);
    }, 0);
  }

  function shippingCost(sub) {
    if (!state.cart.length) return 0;
    return sub >= SHIP_THRESHOLD ? 0 : SHIP_FEE;
  }

  function setEra(era) {
    state.era = era;
    document.body.setAttribute("data-era", era);
    var mood = window.LT_ERAS.filter(function (e) { return e.id === era; })[0];
    els.mood.textContent = mood ? mood.mood : "";
    renderEras();
    renderRack();
  }

  function renderEras() {
    els.eraRail.innerHTML = window.LT_ERAS.map(function (era) {
      var pressed = state.era === era.id ? "true" : "false";
      return (
        '<button class="era-tag" type="button" data-era="' + era.id + '" aria-pressed="' + pressed + '">' +
        '<span class="string" aria-hidden="true"></span>' +
        '<span class="tag-body">' +
        '<span class="era-name">' + era.short + "</span>" +
        '<span class="era-meta">' + (era.id === "all" ? "full rack" : "decade") + "</span>" +
        "</span></button>"
      );
    }).join("");
  }

  function renderChips() {
    els.categoryChips.innerHTML =
      '<span class="chip-label">Category</span>' +
      window.LT_CATEGORIES.map(function (c) {
        return '<button class="chip" type="button" data-category="' + c.id + '" aria-pressed="' + (state.category === c.id) + '">' + c.label + "</button>";
      }).join("");
    els.sizeChips.innerHTML =
      '<span class="chip-label">Size</span>' +
      window.LT_SIZES.map(function (s) {
        var label = s === "all" ? "All sizes" : s;
        return '<button class="chip" type="button" data-size="' + s + '" aria-pressed="' + (state.size === s) + '">' + label + "</button>";
      }).join("");
  }

  function renderRack() {
    var list = filtered();
    els.rackCount.textContent = list.length + (list.length === 1 ? " piece" : " pieces");
    if (!list.length) {
      els.rack.innerHTML = '<p class="empty-rack">Nothing on this hook right now. Try another era, size, or search.</p>';
      return;
    }
    els.rack.innerHTML = list.map(function (p) {
      return (
        '<button class="card" type="button" data-open="' + p.id + '">' +
        '<div class="polaroid">' +
        '<div class="look-frame">' + window.LT_illustrate(p) + "</div>" +
        '<div class="card-caption">' +
        '<div class="card-era">' + p.eraLabel + " · size " + p.size + "</div>" +
        "<h2>" + p.name + "</h2>" +
        '<div class="card-row"><span>' + p.categoryLabel + '</span><span class="price">' + money(p.price) + "</span></div>" +
        '<div class="badge-row">' +
        '<span class="badge">1 of 1</span>' +
        '<span class="badge">Grade ' + p.conditionGrade + "</span>" +
        (p.sold ? '<span class="badge sold">Sold</span>' : "") +
        "</div>" +
        '<div class="card-detail">Pit ' + p.measurements.pit + " · Length " + p.measurements.length + " · Waist " + p.measurements.waist + "</div>" +
        "</div></div></button>"
      );
    }).join("");
  }

  function updateCounts() {
    els.bagCount.textContent = String(state.cart.length);
    els.wishCount.textContent = String(state.wish.length);
    els.bagCount.classList.toggle("hidden", state.cart.length === 0);
    els.wishCount.classList.toggle("hidden", state.wish.length === 0);
    els.accountBtn.querySelector(".label").textContent = state.user ? state.user.name.split(" ")[0] : "Account";
  }

  function openLayer(name) {
    closeLayers(false);
    els.overlay.hidden = false;
    requestAnimationFrame(function () {
      els.overlay.classList.add("is-open");
    });
    var node = els[name];
    node.hidden = false;
    requestAnimationFrame(function () {
      node.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
  }

  function closeLayers() {
    ["cartDrawer", "accountDrawer", "productModal", "checkoutModal", "googleModal"].forEach(function (key) {
      els[key].classList.remove("is-open");
      els[key].hidden = true;
    });
    els.overlay.classList.remove("is-open");
    els.overlay.hidden = true;
    document.body.style.overflow = "";
  }

  function renderCart() {
    var sub = cartSubtotal();
    var ship = shippingCost(sub);
    var remain = Math.max(0, SHIP_THRESHOLD - sub);
    var pct = Math.min(100, (sub / SHIP_THRESHOLD) * 100);
    var items = state.cart.map(function (id) {
      var p = findProduct(id);
      if (!p) return "";
      return (
        '<div class="cart-item">' +
        '<div class="cart-thumb">' + window.LT_illustrate(p) + "</div>" +
        "<div><strong>" + p.name + "</strong><div class=\"price\">" + money(p.price) + " · qty 1</div>" +
        '<div class="card-era">' + p.eraLabel + " · " + p.size + "</div></div>" +
        '<button class="ghost-btn" type="button" data-remove="' + p.id + '">Remove</button>' +
        "</div>"
      );
    }).join("");

    els.cartBody.innerHTML =
      '<div class="receipt">' +
      '<div class="receipt-line"><span>LAVENDERLY THREADS</span><span>OKC</span></div>' +
      (items || "<p>Your bag is empty. Hang something lovely on it.</p>") +
      '<div class="ship-progress">' +
      "<p>" + (remain > 0 ? money(remain) + " away from free domestic shipping" : "Free domestic shipping unlocked") + "</p>" +
      '<div class="meter" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      "</div>" +
      '<div class="totals-row"><span>Subtotal</span><span>' + money(sub) + "</span></div>" +
      '<div class="totals-row"><span>Shipping</span><span>' + (ship === 0 && sub > 0 ? "Free" : money(ship)) + "</span></div>" +
      '<div class="totals-row"><strong>Estimated total</strong><strong>' + money(sub + ship) + "</strong></div>" +
      "</div>" +
      '<div class="product-actions">' +
      '<button class="solid-btn" type="button" id="checkout-btn"' + (state.cart.length ? "" : " disabled") + ">Proceed to checkout</button>" +
      "</div>";
  }

  function renderProduct(id) {
    var p = findProduct(id);
    if (!p) return;
    state.activeProduct = id;
    els.productTitle.textContent = p.name;
    var wished = state.wish.indexOf(p.id) !== -1;
    var inBag = state.cart.indexOf(p.id) !== -1;
    els.productBody.innerHTML =
      '<div class="product-layout">' +
      '<div class="polaroid"><div class="look-frame">' + window.LT_illustrate(p) + "</div></div>" +
      "<div>" +
      '<p class="card-era">' + p.eraLabel + " · " + p.categoryLabel + " · size " + p.size + "</p>" +
      '<p class="price" style="font-size:1.2rem">' + money(p.price) + "</p>" +
      '<div class="badge-row"><span class="badge">1 of 1</span><span class="badge">' + p.condition + '</span>' +
      (p.sold ? '<span class="badge sold">Sold</span>' : "") + "</div>" +
      "<p>" + p.description + "</p>" +
      "<p><strong>Styling:</strong> " + p.styling + "</p>" +
      "<p><strong>Condition notes:</strong> " + p.conditionNotes + "</p>" +
      "<p><strong>Fabric:</strong> " + p.fabric + "</p>" +
      '<table class="measure-table"><tbody>' +
      "<tr><th>Pit to pit</th><td>" + p.measurements.pit + "</td></tr>" +
      "<tr><th>Length</th><td>" + p.measurements.length + "</td></tr>" +
      "<tr><th>Waist</th><td>" + p.measurements.waist + "</td></tr>" +
      "<tr><th>Notes</th><td>" + p.measurements.extra + "</td></tr>" +
      "</tbody></table>" +
      '<div class="product-actions">' +
      '<button class="ghost-btn heart-btn" type="button" id="wish-toggle" aria-pressed="' + wished + '">' + (wished ? "Saved to wishlist" : "Save to wishlist") + "</button>" +
      '<button class="solid-btn" type="button" id="add-bag"' + (p.sold || inBag ? " disabled" : "") + ">" +
      (p.sold ? "Sold from the rack" : inBag ? "Already in bag" : "Add to bag") +
      "</button></div>" +
      '<p class="fine-print">Quantity is capped at 1 because this piece is one of one.</p>' +
      "</div></div>";
  }

  function renderAccount() {
    if (!state.user) {
      els.accountBody.innerHTML =
        "<p>Sign in to keep a wishlist and order history on this device, or continue as a guest at checkout.</p>" +
        '<div class="product-actions">' +
        '<button class="solid-btn" type="button" id="open-google">Continue with Google</button>' +
        "</div>" +
        '<p class="fine-print">Prototype sign-in. Later this can connect to Firebase Auth or Supabase Auth.</p>';
      return;
    }
    var wishes = state.wish.map(function (id) {
      var p = findProduct(id);
      if (!p) return "";
      return '<div class="wish-mini"><span>' + p.name + (p.sold ? " (sold)" : "") + '</span><button class="ghost-btn" type="button" data-open="' + p.id + '">View</button></div>';
    }).join("") || "<p>No saved pieces yet.</p>";
    var orders = state.orders.filter(function (o) {
      return o.userId === state.user.id;
    }).map(function (o) {
      return '<div class="order-mini"><span>' + o.number + "</span><span>" + money(o.total) + " · " + o.items.length + " piece</span></div>";
    }).join("") || "<p>No orders yet.</p>";
    els.accountBody.innerHTML =
      "<p><strong>" + state.user.name + "</strong><br>" + state.user.email + "</p>" +
      '<div class="account-block"><h3>Wishlist</h3>' + wishes + "</div>" +
      '<div class="account-block"><h3>Order history</h3>' + orders + "</div>" +
      '<div class="product-actions"><button class="ghost-btn" type="button" id="sign-out">Sign out</button></div>';
  }

  function renderGoogle() {
    els.googleBody.innerHTML =
      "<p>Choose a Google account to continue to Lavenderly Threads. This prototype stores the profile in your browser.</p>" +
      '<div class="google-sheet">' +
      DEMO_ACCOUNTS.map(function (a) {
        return (
          '<button class="google-account" type="button" data-google="' + a.id + '">' +
          '<span class="avatar" style="background:' + a.color + '">' + a.name.charAt(0) + "</span>" +
          "<span><strong>" + a.name + "</strong><br>" + a.email + "</span></button>"
        );
      }).join("") +
      '<button class="google-account" type="button" id="google-other">' +
      '<span class="avatar" style="background:#271d2e">+</span>' +
      "<span><strong>Use another account</strong><br>Enter a name and email</span></button>" +
      '<form id="google-form" class="form-grid hidden">' +
      '<label>Name <input name="name" required autocomplete="name"></label>' +
      '<label>Email <input name="email" type="email" required autocomplete="email"></label>' +
      '<p class="form-error" id="google-error"></p>' +
      '<button class="solid-btn" type="submit">Continue</button>' +
      "</form></div>";
  }

  function signIn(profile) {
    state.user = {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      provider: "google-prototype"
    };
    persist();
    updateCounts();
    toast("Signed in as " + profile.name);
    closeLayers();
  }

  function checkoutSummaryHTML() {
    var sub = cartSubtotal();
    var ship = shippingCost(sub);
    return state.cart.map(function (id) {
      var p = findProduct(id);
      return '<div class="totals-row"><span>' + p.name + "</span><span>" + money(p.price) + "</span></div>";
    }).join("") +
      '<div class="totals-row"><span>Shipping</span><span>' + (ship === 0 ? "Free" : money(ship)) + "</span></div>" +
      '<div class="totals-row"><strong>Total</strong><strong>' + money(sub + ship) + "</strong></div>";
  }

  function renderCheckout() {
    var step = state.checkout.step;
    var steps = '<div class="steps"><span class="' + (step === 1 ? "is-on" : "") + '">1 Bag</span><span class="' + (step === 2 ? "is-on" : "") + '">2 Ship</span><span class="' + (step === 3 ? "is-on" : "") + '">3 Pay</span><span class="' + (step === 4 ? "is-on" : "") + '">4 Done</span></div>';
    if (step === 1) {
      els.checkoutBody.innerHTML = steps +
        "<p>How would you like to check out?</p>" +
        '<div class="product-actions">' +
        (state.user
          ? '<button class="solid-btn" type="button" id="continue-account">Continue as ' + state.user.name + "</button>"
          : '<button class="solid-btn" type="button" id="checkout-google">Continue with Google</button>') +
        '<button class="ghost-btn" type="button" id="checkout-guest">Checkout as guest</button>' +
        "</div>" +
        '<div class="account-block">' + checkoutSummaryHTML() + "</div>";
      return;
    }
    if (step === 2) {
      var s = state.checkout.shipping;
      var name = s.name || (state.user ? state.user.name : "");
      var email = s.email || (state.user ? state.user.email : "");
      els.checkoutBody.innerHTML = steps +
        '<form id="ship-form" class="form-grid">' +
        '<label>Full name <input name="name" required value="' + escapeAttr(name) + '"></label>' +
        '<label>Email <input name="email" type="email" required value="' + escapeAttr(email) + '"></label>' +
        '<label>Street address <input name="street" required value="' + escapeAttr(s.street || "") + '"></label>' +
        '<label>City <input name="city" required value="' + escapeAttr(s.city || "Oklahoma City") + '"></label>' +
        '<label>State <input name="region" required value="' + escapeAttr(s.region || "OK") + '"></label>' +
        '<label>ZIP <input name="zip" required value="' + escapeAttr(s.zip || "") + '"></label>' +
        '<p class="form-error" id="ship-error"></p>' +
        '<button class="solid-btn" type="submit">Continue to payment</button>' +
        "</form>";
      return;
    }
    if (step === 3) {
      els.checkoutBody.innerHTML = steps +
        "<p>Simulated payment. No card is charged in this prototype.</p>" +
        '<form id="pay-form" class="form-grid">' +
        '<label>Name on card <input name="cardName" required value="' + escapeAttr(state.checkout.shipping.name || "") + '"></label>' +
        '<label>Card number <input name="cardNumber" inputmode="numeric" required placeholder="ACCT-000015"></label>' +
        '<label>Expiry <input name="expiry" required placeholder="08/28"></label>' +
        '<label>CVC <input name="cvc" required placeholder="123"></label>' +
        '<p class="form-error" id="pay-error"></p>' +
        '<div class="account-block">' + checkoutSummaryHTML() + "</div>" +
        '<button class="solid-btn" type="submit">Place order</button>' +
        "</form>";
      return;
    }
    var order = state.checkout.order;
    els.checkoutBody.innerHTML = steps +
      "<p>Thank you. Your order is in.</p>" +
      "<p><strong>Order " + order.number + "</strong></p>" +
      "<p>A confirmation would go to " + order.shipping.email + ". These one of one pieces are now marked sold on this rack.</p>" +
      '<div class="account-block">' + checkoutSummaryHTMLFor(order) + "</div>" +
      '<button class="solid-btn" type="button" id="keep-shopping">Keep browsing</button>';
  }

  function checkoutSummaryHTMLFor(order) {
    return order.items.map(function (item) {
      return '<div class="totals-row"><span>' + item.name + "</span><span>" + money(item.price) + "</span></div>";
    }).join("") +
      '<div class="totals-row"><strong>Total</strong><strong>' + money(order.total) + "</strong></div>";
  }

  function escapeAttr(value) {
    return String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function placeOrder() {
    var sub = cartSubtotal();
    var ship = shippingCost(sub);
    var items = state.cart.map(function (id) {
      var p = findProduct(id);
      return { id: p.id, name: p.name, price: p.price };
    });
    var order = {
      number: "LT-" + String(Date.now()).slice(-6),
      createdAt: new Date().toISOString(),
      userId: state.user ? state.user.id : null,
      guest: !state.user,
      shipping: state.checkout.shipping,
      items: items,
      subtotal: sub,
      shippingCost: ship,
      total: sub + ship
    };
    state.orders.unshift(order);
    items.forEach(function (item) {
      if (state.soldIds.indexOf(item.id) === -1) state.soldIds.push(item.id);
    });
    state.cart = [];
    state.checkout.order = order;
    state.checkout.step = 4;
    persist();
    updateCounts();
    renderRack();
    renderCheckout();
  }

  function addToBag(id) {
    var p = findProduct(id);
    if (!p || p.sold) return;
    if (state.cart.indexOf(id) !== -1) {
      toast("This one of one piece is already in your bag");
      return;
    }
    state.cart.push(id);
    persist();
    updateCounts();
    toast("Added to bag");
  }

  function toggleWish(id) {
    var i = state.wish.indexOf(id);
    if (i === -1) state.wish.push(id);
    else state.wish.splice(i, 1);
    persist();
    updateCounts();
  }

  function bind() {
    els.eraRail.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-era]");
      if (btn) setEra(btn.getAttribute("data-era"));
    });
    els.categoryChips.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-category]");
      if (!btn) return;
      state.category = btn.getAttribute("data-category");
      renderChips();
      renderRack();
    });
    els.sizeChips.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-size]");
      if (!btn) return;
      state.size = btn.getAttribute("data-size");
      renderChips();
      renderRack();
    });
    els.search.addEventListener("input", function () {
      state.query = els.search.value;
      renderRack();
    });
    els.sort.addEventListener("change", function () {
      state.sort = els.sort.value;
      renderRack();
    });
    els.rack.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-open]");
      if (!btn) return;
      renderProduct(btn.getAttribute("data-open"));
      openLayer("productModal");
    });
    els.bagBtn.addEventListener("click", function () {
      renderCart();
      openLayer("cartDrawer");
    });
    els.wishBtn.addEventListener("click", function () {
      renderAccount();
      openLayer("accountDrawer");
    });
    els.accountBtn.addEventListener("click", function () {
      renderAccount();
      openLayer("accountDrawer");
    });
    els.overlay.addEventListener("click", closeLayers);
    document.addEventListener("click", function (e) {
      var close = e.target.closest("[data-close]");
      if (close) closeLayers();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLayers();
    });

    els.cartBody.addEventListener("click", function (e) {
      var remove = e.target.closest("[data-remove]");
      if (remove) {
        state.cart = state.cart.filter(function (id) { return id !== remove.getAttribute("data-remove"); });
        persist();
        updateCounts();
        renderCart();
      }
      if (e.target.id === "checkout-btn") {
        state.checkout = { step: 1, mode: null, shipping: {} };
        renderCheckout();
        openLayer("checkoutModal");
      }
    });

    els.productBody.addEventListener("click", function (e) {
      if (e.target.id === "add-bag" && state.activeProduct) {
        addToBag(state.activeProduct);
        renderProduct(state.activeProduct);
      }
      if (e.target.id === "wish-toggle" && state.activeProduct) {
        toggleWish(state.activeProduct);
        renderProduct(state.activeProduct);
      }
    });

    els.accountBody.addEventListener("click", function (e) {
      if (e.target.id === "open-google") {
        renderGoogle();
        openLayer("googleModal");
      }
      if (e.target.id === "sign-out") {
        state.user = null;
        persist();
        updateCounts();
        renderAccount();
        toast("Signed out");
      }
      var view = e.target.closest("[data-open]");
      if (view) {
        renderProduct(view.getAttribute("data-open"));
        openLayer("productModal");
      }
    });

    els.googleBody.addEventListener("click", function (e) {
      var pick = e.target.closest("[data-google]");
      if (pick) {
        var acc = DEMO_ACCOUNTS.filter(function (a) { return a.id === pick.getAttribute("data-google"); })[0];
        if (acc) {
          signIn(acc);
          if (state.checkout.mode === "google-pending") {
            state.checkout.mode = "account";
            state.checkout.step = 2;
            renderCheckout();
            openLayer("checkoutModal");
          }
        }
      }
      if (e.target.id === "google-other") {
        $("google-form").classList.remove("hidden");
      }
    });

    els.googleBody.addEventListener("submit", function (e) {
      if (e.target.id !== "google-form") return;
      e.preventDefault();
      var name = e.target.name.value.trim();
      var email = e.target.email.value.trim();
      if (!name || !email) {
        $("google-error").textContent = "Name and email are needed.";
        return;
      }
      signIn({ id: "g-" + email.toLowerCase(), name: name, email: email });
      if (state.checkout.mode === "google-pending") {
        state.checkout.mode = "account";
        state.checkout.step = 2;
        renderCheckout();
        openLayer("checkoutModal");
      }
    });

    els.checkoutBody.addEventListener("click", function (e) {
      if (e.target.id === "checkout-guest") {
        state.checkout.mode = "guest";
        state.checkout.step = 2;
        renderCheckout();
      }
      if (e.target.id === "continue-account") {
        state.checkout.mode = "account";
        state.checkout.step = 2;
        renderCheckout();
      }
      if (e.target.id === "checkout-google") {
        state.checkout.mode = "google-pending";
        renderGoogle();
        openLayer("googleModal");
      }
      if (e.target.id === "keep-shopping") closeLayers();
    });

    els.checkoutBody.addEventListener("submit", function (e) {
      if (e.target.id === "ship-form") {
        e.preventDefault();
        var f = e.target;
        var shipping = {
          name: f.name.value.trim(),
          email: f.email.value.trim(),
          street: f.street.value.trim(),
          city: f.city.value.trim(),
          region: f.region.value.trim(),
          zip: f.zip.value.trim()
        };
        if (!shipping.name || !shipping.email || !shipping.street || !shipping.city || !shipping.region || !shipping.zip) {
          $("ship-error").textContent = "Please fill in every shipping field.";
          return;
        }
        state.checkout.shipping = shipping;
        state.checkout.step = 3;
        renderCheckout();
      }
      if (e.target.id === "pay-form") {
        e.preventDefault();
        var p = e.target;
        var num = p.cardNumber.value.replace(/\s/g, "");
        if (!p.cardName.value.trim() || num.length < 12 || !p.expiry.value.trim() || !p.cvc.value.trim()) {
          $("pay-error").textContent = "Enter a simulated card name, number, expiry, and CVC.";
          return;
        }
        placeOrder();
      }
    });
  }

  function init() {
    els = {
      eraRail: $("era-rail"),
      mood: $("era-mood"),
      categoryChips: $("category-chips"),
      sizeChips: $("size-chips"),
      search: $("search"),
      sort: $("sort"),
      rack: $("rack"),
      rackCount: $("rack-count"),
      bagBtn: $("bag-btn"),
      wishBtn: $("wish-btn"),
      accountBtn: $("account-btn"),
      bagCount: $("bag-count"),
      wishCount: $("wish-count"),
      overlay: $("overlay"),
      cartDrawer: $("cart-drawer"),
      cartBody: $("cart-body"),
      accountDrawer: $("account-drawer"),
      accountBody: $("account-body"),
      productModal: $("product-modal"),
      productTitle: $("product-title"),
      productBody: $("product-body"),
      checkoutModal: $("checkout-modal"),
      checkoutBody: $("checkout-body"),
      googleModal: $("google-modal"),
      googleBody: $("google-body"),
      toast: $("toast")
    };
    $("brand-logo").innerHTML = window.LT_logoSvg({ size: 78 });
    $("footer-logo").innerHTML = window.LT_logoSvg({ size: 64 });
    hydrate();
    renderEras();
    renderChips();
    setEra("all");
    updateCounts();
    bind();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
