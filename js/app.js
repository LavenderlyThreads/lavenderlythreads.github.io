/* Lavenderly Threads storefront prototype */
(function () {
  var STORAGE = {
    cart: "lavenderly.cart",
    wish: "lavenderly.wishlist",
    user: "lavenderly.user",
    orders: "lavenderly.orders",
    sold: "lavenderly.sold",
    collage: "lavenderly.collage",
    collageBackdrop: "lavenderly.collageBackdrop",
    collageLayout: "lavenderly.collageLayout"
  };

  var SHIP_THRESHOLD = 50;
  var SHIP_FEE = 8;
  var COLLAGE_MAX = 4;
  var REST_ANGLES = [-3, 2, -1.5, 2.5, -2];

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
    collage: [],
    collageBackdrop: "cream",
    collageLayout: {},
    collageSeed: 1,
    checkout: { step: 1, mode: null, shipping: {} },
    activeProduct: null,
    justSold: [],
    flipped: {}
  };

  var els = {};
  var reduceMotion = false;
  var eraAnim = { token: 0, timers: [], rackBusy: false };
  var tagPhysics = {};
  var pendulumRaf = 0;
  var lastPendulum = 0;
  var freshDrag = { active: false, moved: false, startX: 0, scroll: 0 };
  var ERA_EXIT_MS = 260;
  var ERA_ENTER_MS = 540;
  var ERA_STAGGER_MS = 45;
  var ERA_STAGGER_CAP = 5;
  var TAG_SWAY_MS = 1200;
  var MOOD_FADE_MS = 280;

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

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
    saveJSON(STORAGE.collage, state.collage);
    saveJSON(STORAGE.collageBackdrop, state.collageBackdrop);
    saveJSON(STORAGE.collageLayout, state.collageLayout);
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
    state.collage = loadJSON(STORAGE.collage, []);
    state.collageBackdrop = loadJSON(STORAGE.collageBackdrop, "cream");
    state.collageLayout = loadJSON(STORAGE.collageLayout, {});
    state.cart = state.cart.filter(function (id) {
      var p = findProduct(id);
      return p && !p.sold;
    });
    state.collage = state.collage.filter(function (id) {
      return !!findProduct(id);
    }).slice(0, COLLAGE_MAX);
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

  function newestDrops() {
    return catalog().slice().sort(function (a, b) {
      return String(b.dropped).localeCompare(String(a.dropped));
    }).slice(0, 6);
  }

  function cartSubtotal() {
    return state.cart.reduce(function (sum, id) {
      var p = findProduct(id);
      return sum + (p ? p.price : 0);
    }, 0);
  }

  function collageSubtotal() {
    return state.collage.reduce(function (sum, id) {
      var p = findProduct(id);
      return sum + (p && !p.sold ? p.price : 0);
    }, 0);
  }

  function shippingCost(sub) {
    if (!state.cart.length) return 0;
    return sub >= SHIP_THRESHOLD ? 0 : SHIP_FEE;
  }

  function prefersReduce() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function clearEraTimers() {
    eraAnim.timers.forEach(function (id) { clearTimeout(id); });
    eraAnim.timers = [];
  }

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    eraAnim.timers.push(id);
    return id;
  }

  function eraMeta(era) {
    return window.LT_ERAS.filter(function (e) { return e.id === era; })[0];
  }

  function restAngle(index, eraId) {
    if (state.era === eraId) return 0;
    return REST_ANGLES[index] || 0;
  }

  function applyTagTransform(tag, index) {
    var id = tag.getAttribute("data-era");
    var phys = tagPhysics[id] || { angle: restAngle(index, id) };
    tag.style.transform = "rotate(" + phys.angle.toFixed(2) + "deg)";
  }

  function seedTagPhysics() {
    var tags = els.eraRail.querySelectorAll(".era-tag");
    tags.forEach(function (tag, index) {
      var id = tag.getAttribute("data-era");
      if (!tagPhysics[id]) {
        tagPhysics[id] = { angle: restAngle(index, id), from: restAngle(index, id), amp: 0, start: 0, active: false };
      }
      applyTagTransform(tag, index);
    });
  }

  function startPendulum() {
    if (reduceMotion || pendulumRaf) return;
    lastPendulum = performance.now();
    pendulumRaf = requestAnimationFrame(tickPendulum);
  }

  function tickPendulum(now) {
    var tags = els.eraRail.querySelectorAll(".era-tag");
    var moving = false;
    tags.forEach(function (tag, index) {
      var id = tag.getAttribute("data-era");
      var phys = tagPhysics[id];
      if (!phys) return;
      var target = restAngle(index, id);
      if (!phys.active) {
        phys.angle = target;
        applyTagTransform(tag, index);
        return;
      }
      var p = Math.min(1, (now - phys.start) / TAG_SWAY_MS);
      var settle = 1 - Math.pow(1 - p, 3);
      var envelope = Math.pow(1 - p, 1.45);
      var sway = phys.amp * envelope * Math.sin(Math.PI * 2.05 * p);
      phys.angle = phys.from + (target - phys.from) * settle + sway;
      if (p < 1) moving = true;
      else {
        phys.angle = target;
        phys.active = false;
        phys.amp = 0;
      }
      applyTagTransform(tag, index);
    });
    if (moving) pendulumRaf = requestAnimationFrame(tickPendulum);
    else pendulumRaf = 0;
  }

  function swingTags(clickedId) {
    var tags = Array.prototype.slice.call(els.eraRail.querySelectorAll(".era-tag"));
    var idx = -1;
    var now = performance.now();
    tags.forEach(function (tag, i) {
      if (tag.getAttribute("data-era") === clickedId) idx = i;
    });
    tags.forEach(function (tag, i) {
      var id = tag.getAttribute("data-era");
      if (!tagPhysics[id]) {
        tagPhysics[id] = { angle: restAngle(i, id), from: restAngle(i, id), amp: 0, start: 0, active: false };
      }
      var dist = i - idx;
      if (reduceMotion) {
        tagPhysics[id].angle = restAngle(i, id);
        tagPhysics[id].active = false;
        applyTagTransform(tag, i);
        return;
      }
      var amp = 1.2;
      if (dist === 0) amp = 3;
      else if (Math.abs(dist) === 1) amp = 2.15;
      else if (Math.abs(dist) === 2) amp = 1.45;
      var dir = dist === 0 ? 1 : dist > 0 ? -1 : 1;
      tagPhysics[id].from = tagPhysics[id].angle;
      tagPhysics[id].amp = amp * dir;
      tagPhysics[id].start = now;
      tagPhysics[id].active = true;
    });
    startPendulum();
  }

  function showEraWatermark(era) {
    if (reduceMotion || !els.watermark) return;
    var meta = eraMeta(era);
    els.watermark.textContent = meta ? meta.flash : era;
    els.watermark.classList.remove("is-on");
    void els.watermark.offsetWidth;
    els.watermark.classList.add("is-on");
    later(function () {
      els.watermark.classList.remove("is-on");
    }, 760);
  }

  function transitionMood(mood) {
    els.mood.classList.remove("is-entering");
    els.mood.classList.add("is-fading");
    later(function () {
      els.mood.textContent = mood ? mood.mood : "";
      els.mood.classList.remove("is-fading");
      els.mood.classList.add("is-entering");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          els.mood.classList.remove("is-entering");
        });
      });
    }, MOOD_FADE_MS);
  }

  function lockRackHeight() {
    var height = els.rack.getBoundingClientRect().height;
    els.rack.style.transition = "none";
    els.rack.style.height = height + "px";
  }

  function releaseRackHeight() {
    els.rack.style.transition = "";
    els.rack.style.height = "";
    eraAnim.rackBusy = false;
  }

  function interpolateRackHeight(token) {
    var from = els.rack.getBoundingClientRect().height;
    els.rack.style.transition = "none";
    els.rack.style.height = "auto";
    var to = els.rack.getBoundingClientRect().height;
    els.rack.style.height = from + "px";
    void els.rack.offsetHeight;
    els.rack.style.transition = "height 720ms cubic-bezier(0.22, 1, 0.36, 1)";
    els.rack.style.height = to + "px";
    later(function () {
      if (token !== eraAnim.token) return;
      releaseRackHeight();
    }, 740);
  }

  function rackMotionNodes() {
    return els.rack.querySelectorAll(".card, .empty-rack");
  }

  function resetRackMotion() {
    rackMotionNodes().forEach(function (node) {
      node.classList.remove("is-era-exit", "is-era-enter", "is-era-enter-active");
      node.style.removeProperty("--stagger-i");
      node.style.opacity = "";
      node.style.transform = "";
      node.style.transition = "";
    });
    releaseRackHeight();
  }

  function setEra(era, opts) {
    opts = opts || {};
    var animate = opts.animate !== false;
    var changed = era !== state.era;
    if (!changed && animate) {
      renderEras(true);
      if (opts.swing !== false) swingTags(era);
      return;
    }
    if (animate) {
      clearEraTimers();
      eraAnim.token += 1;
      if (els.watermark) els.watermark.classList.remove("is-on");
    }
    state.era = era;
    document.body.setAttribute("data-era", era);
    var mood = eraMeta(era);
    renderEras(true);
    if (opts.swing !== false) swingTags(era);
    if (animate && !reduceMotion) {
      transitionMood(mood);
      showEraWatermark(era);
      sweepRack();
    } else {
      els.mood.textContent = mood ? mood.mood : "";
      els.mood.classList.remove("is-fading", "is-entering");
      if (els.watermark) els.watermark.classList.remove("is-on");
      resetRackMotion();
      renderRack();
    }
    renderFreshDrops();
  }

  function renderEras(keepPhysics) {
    if (!keepPhysics) tagPhysics = {};
    var tags = els.eraRail.querySelectorAll(".era-tag");
    if (!tags.length) {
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
    } else {
      tags.forEach(function (tag) {
        var id = tag.getAttribute("data-era");
        tag.setAttribute("aria-pressed", state.era === id ? "true" : "false");
      });
    }
    seedTagPhysics();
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

  function soldStampHTML(id) {
    var thump = state.justSold.indexOf(id) !== -1 && !reduceMotion ? " is-thump" : "";
    return '<span class="sold-stamp' + thump + '" aria-hidden="true">SOLD</span>';
  }

  function cardHTML(p) {
    var pinned = state.collage.indexOf(p.id) !== -1;
    var inBag = state.cart.indexOf(p.id) !== -1;
    var flipped = !!state.flipped[p.id];
    return (
      '<article class="card' + (flipped ? " is-flipped" : "") + '" data-id="' + p.id + '">' +
      '<div class="flip-scene"><div class="flip-inner">' +
      '<div class="polaroid polaroid-front">' +
      window.LT_eraStamp(state.era) +
      '<button class="look-hit" type="button" data-open="' + p.id + '">' +
      '<div class="look-frame">' + window.LT_illustrate(p) + "</div>" +
      '<div class="card-caption">' +
      '<div class="card-era">' + p.eraLabel + " · size " + p.size + "</div>" +
      "<h2>" + escapeHtml(p.name) + "</h2>" +
      '<div class="card-row"><span>' + p.categoryLabel + '</span><span class="price">' + money(p.price) + "</span></div>" +
      '<div class="badge-row">' +
      '<span class="badge">1 of 1</span>' +
      '<span class="badge">Grade ' + p.conditionGrade + "</span>" +
      (p.sold ? '<span class="badge sold">Sold</span>' : "") +
      "</div></div></button>" +
      '<div class="card-tools">' +
      '<button class="flip-tab" type="button" data-flip="' + p.id + '">Flip card</button>' +
      '<button class="pin-mini" type="button" data-pin="' + p.id + '" aria-pressed="' + pinned + '">' + (pinned ? "Pinned" : "Pin to collage") + "</button>" +
      '<button class="add-mini" type="button" data-add="' + p.id + '"' + (p.sold || inBag ? " disabled" : "") + ">" + (p.sold ? "Sold" : inBag ? "In bag" : "Add") + "</button>" +
      "</div>" +
      (p.sold ? soldStampHTML(p.id) : "") +
      "</div>" +
      '<div class="polaroid polaroid-back">' +
      '<p class="back-kicker">' + p.eraLabel + " · Grade " + p.conditionGrade + "</p>" +
      "<h3>" + escapeHtml(p.name) + "</h3>" +
      '<div class="hand-notes">' +
      "<p>Pit to pit: " + p.measurements.pit + "</p>" +
      "<p>Waist: " + p.measurements.waist + "</p>" +
      "<p>Length: " + p.measurements.length + "</p>" +
      "<p>" + p.measurements.extra + "</p>" +
      "<p>" + p.fabric + "</p>" +
      "<p>Grade " + p.conditionGrade + ": " + p.condition + "</p>" +
      "<p>" + p.styleTip + "</p>" +
      "</div>" +
      '<div class="back-actions">' +
      '<button class="ghost-btn" type="button" data-flip="' + p.id + '">Flip back</button>' +
      '<button class="ghost-btn" type="button" data-open="' + p.id + '">Open details</button>' +
      '<button class="solid-btn" type="button" data-add="' + p.id + '"' + (p.sold || inBag ? " disabled" : "") + ">" + (p.sold ? "Sold" : "Add to bag") + "</button>" +
      "</div>" +
      (p.sold ? soldStampHTML(p.id) : "") +
      "</div></div></div></article>"
    );
  }

  function paintRack() {
    var list = filtered();
    els.rackCount.textContent = list.length + (list.length === 1 ? " piece" : " pieces");
    if (!list.length) {
      els.rack.innerHTML = '<p class="empty-rack">Nothing on this hook right now. Try another era, size, or search.</p>';
      return;
    }
    els.rack.innerHTML = list.map(cardHTML).join("");
  }

  function renderRack() {
    if (eraAnim.rackBusy) {
      clearEraTimers();
      eraAnim.token += 1;
      resetRackMotion();
    }
    paintRack();
  }

  function freezeNodeMotion(node) {
    var style = window.getComputedStyle(node);
    node.style.transition = "none";
    node.style.opacity = style.opacity;
    node.style.transform = style.transform === "none" ? "translateY(0px) scale(1)" : style.transform;
    node.classList.remove("is-era-exit", "is-era-enter", "is-era-enter-active");
  }

  function sweepRack() {
    var token = eraAnim.token;
    if (reduceMotion) {
      paintRack();
      return;
    }
    eraAnim.rackBusy = true;
    lockRackHeight();
    var nodes = rackMotionNodes();
    if (!nodes.length) {
      paintRack();
      incomingSweep(token);
      return;
    }
    nodes.forEach(freezeNodeMotion);
    void els.rack.offsetWidth;
    nodes.forEach(function (node) {
      node.style.transition = "opacity " + ERA_EXIT_MS + "ms cubic-bezier(0.4, 0, 0.2, 1), transform " + ERA_EXIT_MS + "ms cubic-bezier(0.4, 0, 0.2, 1)";
      node.style.opacity = "0";
      node.style.transform = "translateY(11px) scale(1)";
      node.classList.add("is-era-exit");
    });
    later(function () {
      if (token !== eraAnim.token) return;
      paintRack();
      incomingSweep(token);
    }, ERA_EXIT_MS);
  }

  function incomingSweep(token) {
    if (token !== eraAnim.token) return;
    var nodes = rackMotionNodes();
    nodes.forEach(function (node, i) {
      node.style.opacity = "";
      node.style.transform = "";
      node.style.transition = "";
      node.classList.remove("is-era-exit");
      node.classList.add("is-era-enter");
      node.style.setProperty("--stagger-i", String(Math.min(i, ERA_STAGGER_CAP)));
    });
    interpolateRackHeight(token);
    void els.rack.offsetWidth;
    requestAnimationFrame(function () {
      if (token !== eraAnim.token) return;
      nodes.forEach(function (node) {
        node.classList.add("is-era-enter-active");
      });
    });
    var lastDelay = Math.min(Math.max(nodes.length - 1, 0), ERA_STAGGER_CAP) * ERA_STAGGER_MS;
    later(function () {
      if (token !== eraAnim.token) return;
      nodes.forEach(function (node) {
        node.classList.remove("is-era-enter", "is-era-enter-active");
        node.style.removeProperty("--stagger-i");
        node.style.opacity = "";
        node.style.transform = "";
        node.style.transition = "";
      });
    }, ERA_ENTER_MS + lastDelay + 40);
  }

  function renderFreshDrops() {
    var drops = newestDrops();
    els.freshTrack.innerHTML = drops.map(function (p) {
      return (
        '<button class="fresh-card" type="button" data-open="' + p.id + '">' +
        '<span class="pin" aria-hidden="true"></span>' +
        '<div class="fresh-polaroid">' +
        '<div class="look-frame">' + window.LT_illustrate(p) + "</div>" +
        '<div class="fresh-caption"><strong>' + escapeHtml(p.name) + "</strong><span>" + p.eraLabel + " · " + money(p.price) + (p.sold ? " · Sold" : "") + "</span></div>" +
        (p.sold ? soldStampHTML(p.id) : "") +
        "</div></button>"
      );
    }).join("");
  }

  function updateCounts() {
    els.bagCount.textContent = String(state.cart.length);
    els.wishCount.textContent = String(state.wish.length);
    els.collageCount.textContent = String(state.collage.length);
    els.bagCount.classList.toggle("hidden", state.cart.length === 0);
    els.wishCount.classList.toggle("hidden", state.wish.length === 0);
    els.collageCount.classList.toggle("hidden", state.collage.length === 0);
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

  function defaultLayout(id, index) {
    var spots = [
      { x: 18, y: 22, rot: -7 },
      { x: 148, y: 36, rot: 6 },
      { x: 78, y: 128, rot: -3 },
      { x: 196, y: 142, rot: 8 }
    ];
    var spot = spots[index % spots.length];
    return { x: spot.x, y: spot.y, rot: spot.rot };
  }

  function ensureLayout() {
    state.collage.forEach(function (id, index) {
      if (!state.collageLayout[id]) state.collageLayout[id] = defaultLayout(id, index);
    });
  }

  function renderCollage() {
    ensureLayout();
    var sub = collageSubtotal();
    var remain = Math.max(0, SHIP_THRESHOLD - sub);
    var pct = Math.min(100, (sub / SHIP_THRESHOLD) * 100);
    var pins = state.collage.map(function (id) {
      var p = findProduct(id);
      if (!p) return "";
      var lay = state.collageLayout[id] || defaultLayout(id, 0);
      return (
        '<button class="collage-pin" type="button" data-open="' + p.id + '" style="left:' + lay.x + "px;top:" + lay.y + 'px;--pin-rot:' + lay.rot + 'deg">' +
        '<span class="washi-bit" aria-hidden="true"></span>' +
        '<div class="mini-polaroid">' +
        '<div class="look-frame">' + window.LT_illustrate(p) + "</div>" +
        '<span class="mini-name">' + escapeHtml(p.name) + "</span>" +
        (p.sold ? soldStampHTML(p.id) : "") +
        "</div></button>"
      );
    }).join("");
    var list = state.collage.map(function (id) {
      var p = findProduct(id);
      if (!p) return "";
      return '<div class="wish-mini"><span>' + escapeHtml(p.name) + (p.sold ? " (sold)" : "") + " · " + money(p.price) + '</span><button class="ghost-btn" type="button" data-unpin="' + p.id + '">Remove</button></div>';
    }).join("") || "<p>Pin up to four pieces from the rack or a product card.</p>";

    els.collageBody.innerHTML =
      "<p>Pin three or four pieces, shuffle the layout, then add the outfit in one click.</p>" +
      '<div class="swatch-row" role="group" aria-label="Collage backdrop">' +
      '<button class="swatch swatch-cream" type="button" data-backdrop="cream" aria-pressed="' + (state.collageBackdrop === "cream") + '" aria-label="Cream paper"></button>' +
      '<button class="swatch swatch-gingham" type="button" data-backdrop="gingham" aria-pressed="' + (state.collageBackdrop === "gingham") + '" aria-label="Lilac gingham"></button>' +
      '<button class="swatch swatch-graph" type="button" data-backdrop="graph" aria-pressed="' + (state.collageBackdrop === "graph") + '" aria-label="Vintage graph paper"></button>' +
      "</div>" +
      '<div class="collage-board bg-' + state.collageBackdrop + '">' + (pins || '<p class="fine-print" style="padding:18px">The corkboard is waiting for Polaroids.</p>') + "</div>" +
      list +
      '<div class="ship-progress"><p>' + (remain > 0 ? money(remain) + " away from free domestic shipping" : "This outfit hits free domestic shipping") + "</p>" +
      '<div class="meter" aria-hidden="true"><span style="width:' + pct + '%"></span></div></div>' +
      '<div class="totals-row"><span>Outfit subtotal</span><span>' + money(sub) + "</span></div>" +
      '<div class="collage-actions">' +
      '<button class="ghost-btn" type="button" id="collage-shuffle">Shuffle layout</button>' +
      '<button class="ghost-btn" type="button" id="collage-nudge">Nudge pieces</button>' +
      '<button class="solid-btn" type="button" id="collage-add"' + (state.collage.length ? "" : " disabled") + ">Add full outfit to bag</button>" +
      "</div>";
  }

  function openCollage() {
    renderCollage();
    els.collagePanel.hidden = false;
  }

  function closeCollage() {
    els.collagePanel.hidden = true;
  }

  function togglePin(id) {
    var i = state.collage.indexOf(id);
    if (i !== -1) {
      state.collage.splice(i, 1);
      delete state.collageLayout[id];
      persist();
      updateCounts();
      renderRack();
      if (!els.collagePanel.hidden) renderCollage();
      if (state.activeProduct === id && !els.productModal.hidden) renderProduct(id);
      toast("Removed from collage");
      return;
    }
    if (state.collage.length >= COLLAGE_MAX) {
      toast("The collage holds four pieces");
      return;
    }
    state.collage.push(id);
    state.collageLayout[id] = defaultLayout(id, state.collage.length - 1);
    persist();
    updateCounts();
    renderRack();
    if (!els.collagePanel.hidden) renderCollage();
    if (state.activeProduct === id && !els.productModal.hidden) renderProduct(id);
    toast("Pinned to collage");
  }

  function shuffleCollage(nudgeOnly) {
    state.collageSeed += 1;
    state.collage.forEach(function (id, index) {
      var base = defaultLayout(id, index);
      var wobble = nudgeOnly ? 8 : 22;
      state.collageLayout[id] = {
        x: Math.max(8, Math.min(230, base.x + ((state.collageSeed * (index + 3)) % wobble) - wobble / 2)),
        y: Math.max(10, Math.min(170, base.y + ((state.collageSeed * (index + 5)) % wobble) - wobble / 2)),
        rot: base.rot + ((state.collageSeed + index) % 7) - 3
      };
    });
    persist();
    renderCollage();
  }

  function addOutfitToBag() {
    var added = 0;
    var skipped = 0;
    state.collage.forEach(function (id) {
      var p = findProduct(id);
      if (!p || p.sold) {
        skipped += 1;
        return;
      }
      if (state.cart.indexOf(id) === -1) {
        state.cart.push(id);
        added += 1;
      }
    });
    persist();
    updateCounts();
    renderRack();
    renderFreshDrops();
    if (!els.collagePanel.hidden) renderCollage();
    if (added) toast("Added " + added + (added === 1 ? " piece" : " pieces") + " from the outfit");
    else if (skipped) toast("Sold pieces stayed on the collage");
    else toast("Those pieces are already in your bag");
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
    var pinned = state.collage.indexOf(p.id) !== -1;
    els.productBody.innerHTML =
      '<div class="product-layout">' +
      '<div class="polaroid"><div class="look-frame">' + window.LT_illustrate(p) + "</div>" +
      (p.sold ? soldStampHTML(p.id) : "") +
      "</div></div>" +
      "<div>" +
      '<p class="card-era">' + p.eraLabel + " · " + p.categoryLabel + " · size " + p.size + "</p>" +
      '<p class="price" style="font-size:1.2rem">' + money(p.price) + "</p>" +
      '<div class="badge-row"><span class="badge">1 of 1</span><span class="badge">' + p.condition + "</span>" +
      (p.sold ? '<span class="badge sold">Sold</span>' : "") + "</div>" +
      "<p>" + p.description + "</p>" +
      "<p><strong>Styling:</strong> " + p.styling + "</p>" +
      "<p><strong>Condition notes:</strong> " + p.conditionNotes + "</p>" +
      '<div class="care-measure">' +
      window.LT_careTag(p) +
      window.LT_measureDiagram(p) +
      "</div>" +
      '<table class="measure-table"><tbody>' +
      "<tr><th>Pit to pit</th><td>" + p.measurements.pit + "</td></tr>" +
      "<tr><th>Length</th><td>" + p.measurements.length + "</td></tr>" +
      "<tr><th>Waist</th><td>" + p.measurements.waist + "</td></tr>" +
      "<tr><th>Notes</th><td>" + p.measurements.extra + "</td></tr>" +
      "</tbody></table>" +
      '<div class="product-actions">' +
      '<button class="ghost-btn heart-btn" type="button" id="wish-toggle" aria-pressed="' + wished + '">' + (wished ? "Saved to wishlist" : "Save to wishlist") + "</button>" +
      '<button class="ghost-btn" type="button" id="pin-toggle">' + (pinned ? "Pinned to collage" : "Pin to collage") + "</button>" +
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
        '<label>Full name <input name="name" required value="' + escapeHtml(name) + '"></label>' +
        '<label>Email <input name="email" type="email" required value="' + escapeHtml(email) + '"></label>' +
        '<label>Street address <input name="street" required value="' + escapeHtml(s.street || "") + '"></label>' +
        '<label>City <input name="city" required value="' + escapeHtml(s.city || "Oklahoma City") + '"></label>' +
        '<label>State <input name="region" required value="' + escapeHtml(s.region || "OK") + '"></label>' +
        '<label>ZIP <input name="zip" required value="' + escapeHtml(s.zip || "") + '"></label>' +
        '<p class="form-error" id="ship-error"></p>' +
        '<button class="solid-btn" type="submit">Continue to payment</button>' +
        "</form>";
      return;
    }
    if (step === 3) {
      els.checkoutBody.innerHTML = steps +
        "<p>Simulated payment. No card is charged in this prototype.</p>" +
        '<form id="pay-form" class="form-grid">' +
        '<label>Name on card <input name="cardName" required value="' + escapeHtml(state.checkout.shipping.name || "") + '"></label>' +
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
      return (
        '<div class="confirm-piece">' +
        '<div class="totals-row"><span>' + item.name + "</span><span>" + money(item.price) + "</span></div>" +
        soldStampHTML(item.id) +
        "</div>"
      );
    }).join("") +
      '<div class="totals-row"><strong>Total</strong><strong>' + money(order.total) + "</strong></div>";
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
    state.justSold = items.map(function (item) { return item.id; });
    state.cart = [];
    state.checkout.order = order;
    state.checkout.step = 4;
    persist();
    updateCounts();
    renderRack();
    renderFreshDrops();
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
    renderRack();
    toast("Added to bag");
  }

  function toggleWish(id) {
    var i = state.wish.indexOf(id);
    if (i === -1) state.wish.push(id);
    else state.wish.splice(i, 1);
    persist();
    updateCounts();
  }

  function flipCard(id) {
    state.flipped[id] = !state.flipped[id];
    var card = els.rack.querySelector('.card[data-id="' + id + '"]');
    if (card) card.classList.toggle("is-flipped", !!state.flipped[id]);
  }

  function openProduct(id) {
    renderProduct(id);
    openLayer("productModal");
  }

  function bindFreshDrag() {
    var track = els.freshTrack;
    track.addEventListener("pointerdown", function (e) {
      freshDrag.active = true;
      freshDrag.moved = false;
      freshDrag.startX = e.clientX;
      freshDrag.scroll = track.scrollLeft;
      freshDrag.card = e.target.closest("[data-open]");
      track.classList.add("is-dragging");
    });
    track.addEventListener("pointermove", function (e) {
      if (!freshDrag.active) return;
      var dx = e.clientX - freshDrag.startX;
      if (Math.abs(dx) > 6) freshDrag.moved = true;
      track.scrollLeft = freshDrag.scroll - dx;
    });
    function endDrag() {
      if (!freshDrag.active) return;
      freshDrag.active = false;
      track.classList.remove("is-dragging");
      if (freshDrag.moved) {
        freshDrag.suppressClick = true;
        setTimeout(function () {
          freshDrag.suppressClick = false;
          freshDrag.moved = false;
        }, 0);
      }
    }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerleave", function () {
      if (freshDrag.active && !freshDrag.moved) endDrag();
    });
    track.addEventListener("click", function (e) {
      if (freshDrag.suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        freshDrag.suppressClick = false;
        freshDrag.moved = false;
      }
    }, true);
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
      var flip = e.target.closest("[data-flip]");
      if (flip) {
        flipCard(flip.getAttribute("data-flip"));
        return;
      }
      var pin = e.target.closest("[data-pin]");
      if (pin) {
        togglePin(pin.getAttribute("data-pin"));
        return;
      }
      var add = e.target.closest("[data-add]");
      if (add) {
        addToBag(add.getAttribute("data-add"));
        return;
      }
      var open = e.target.closest("[data-open]");
      if (open) openProduct(open.getAttribute("data-open"));
    });
    els.freshTrack.addEventListener("click", function (e) {
      var open = e.target.closest("[data-open]");
      if (open) openProduct(open.getAttribute("data-open"));
    });
    els.freshPrev.addEventListener("click", function () {
      els.freshTrack.scrollBy({ left: -220, behavior: reduceMotion ? "auto" : "smooth" });
    });
    els.freshNext.addEventListener("click", function () {
      els.freshTrack.scrollBy({ left: 220, behavior: reduceMotion ? "auto" : "smooth" });
    });
    bindFreshDrag();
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
    els.collageBtn.addEventListener("click", function () {
      if (els.collagePanel.hidden) openCollage();
      else closeCollage();
    });
    els.collageClose.addEventListener("click", closeCollage);
    els.collageBody.addEventListener("click", function (e) {
      var backdrop = e.target.closest("[data-backdrop]");
      if (backdrop) {
        state.collageBackdrop = backdrop.getAttribute("data-backdrop");
        persist();
        renderCollage();
        return;
      }
      var unpin = e.target.closest("[data-unpin]");
      if (unpin) {
        togglePin(unpin.getAttribute("data-unpin"));
        return;
      }
      if (e.target.id === "collage-shuffle") shuffleCollage(false);
      if (e.target.id === "collage-nudge") shuffleCollage(true);
      if (e.target.id === "collage-add") addOutfitToBag();
      var open = e.target.closest("[data-open]");
      if (open) openProduct(open.getAttribute("data-open"));
    });
    els.overlay.addEventListener("click", closeLayers);
    document.addEventListener("click", function (e) {
      var close = e.target.closest("[data-close]");
      if (close) closeLayers();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeLayers();
        closeCollage();
      }
    });

    els.cartBody.addEventListener("click", function (e) {
      var remove = e.target.closest("[data-remove]");
      if (remove) {
        state.cart = state.cart.filter(function (id) { return id !== remove.getAttribute("data-remove"); });
        persist();
        updateCounts();
        renderCart();
        renderRack();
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
      if (e.target.id === "pin-toggle" && state.activeProduct) {
        togglePin(state.activeProduct);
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
      if (view) openProduct(view.getAttribute("data-open"));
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
      if (e.target.id === "keep-shopping") {
        closeLayers();
        renderRack();
        renderFreshDrops();
      }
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
        var form = e.target;
        var cardName = form.querySelector('[name="cardName"]').value.trim();
        var num = form.querySelector('[name="cardNumber"]').value.replace(/\D/g, "");
        var expiry = form.querySelector('[name="expiry"]').value.trim();
        var cvc = form.querySelector('[name="cvc"]').value.trim();
        if (!cardName || num.length < 12 || !expiry || !cvc) {
          $("pay-error").textContent = "Enter a simulated card name, number, expiry, and CVC.";
          return;
        }
        placeOrder();
      }
    });
  }

  function init() {
    reduceMotion = prefersReduce();
    els = {
      eraRail: $("era-rail"),
      mood: $("era-mood"),
      watermark: $("era-watermark"),
      categoryChips: $("category-chips"),
      sizeChips: $("size-chips"),
      search: $("search"),
      sort: $("sort"),
      rack: $("rack"),
      rackCount: $("rack-count"),
      bagBtn: $("bag-btn"),
      wishBtn: $("wish-btn"),
      collageBtn: $("collage-btn"),
      accountBtn: $("account-btn"),
      bagCount: $("bag-count"),
      wishCount: $("wish-count"),
      collageCount: $("collage-count"),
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
      toast: $("toast"),
      freshTrack: $("fresh-track"),
      freshPrev: $("fresh-prev"),
      freshNext: $("fresh-next"),
      collagePanel: $("collage-panel"),
      collageBody: $("collage-body"),
      collageClose: $("collage-close")
    };
    $("brand-logo").innerHTML = window.LT_logoSvg({ size: 78 });
    $("footer-logo").innerHTML = window.LT_logoSvg({ size: 64 });
    hydrate();
    renderEras();
    renderChips();
    setEra("all", { animate: false, swing: false });
    updateCounts();
    bind();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
