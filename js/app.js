(() => {
  const PRODUCT = {
    name: "The Linen Form Shirt",
    price: 3490,
    collection: "New Season / Premium Essentials",
    description:
      "A relaxed, breathable linen shirt designed for effortless everyday styling and timeless versatility.",
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: {
      ivory: {
        label: "Ivory",
        swatch: "#F2EDE2",
        image: "./assets/products/linen-ivory.jpg",
        alt: "The Linen Form Shirt in Ivory, relaxed button-up silhouette in breathable woven linen",
        stock: { XS: 4, S: 8, M: 0, L: 3, XL: 0 },
      },
      espresso: {
        label: "Espresso",
        swatch: "#4A382D",
        image: "./assets/products/linen-espresso.jpg",
        alt: "The Linen Form Shirt in Espresso, deep brown relaxed button-up linen shirt",
        stock: { XS: 0, S: 5, M: 6, L: 2, XL: 0 },
      },
      sage: {
        label: "Sage",
        swatch: "#8A907A",
        image: "./assets/products/linen-sage.jpg",
        alt: "The Linen Form Shirt in Sage, muted olive-green relaxed button-up linen shirt",
        stock: { XS: 2, S: 0, M: 4, L: 0, XL: 1 },
      },
    },
  };

  const RECOMMENDATIONS = [
    {
      name: "Pleated Linen Trouser",
      category: "Bottoms",
      price: 4290,
      image: "./assets/recommendations/product-1.jpg",
      alt: "Tailored wide-leg pleated linen trousers in warm oatmeal sand",
    },
    {
      name: "Fine Ribbed Knit",
      category: "Knitwear",
      price: 3890,
      image: "./assets/recommendations/product-2.jpg",
      alt: "Relaxed crewneck fine-gauge ribbed cotton knit sweater in ecru cream",
    },
    {
      name: "Relaxed Linen Blazer",
      category: "Tailoring",
      price: 6490,
      image: "./assets/recommendations/product-3.jpg",
      alt: "Single-breasted relaxed linen blazer in muted taupe worn over ivory tee",
    },
    {
      name: "Cotton-Linen Overshirt",
      category: "Outerwear",
      price: 4590,
      image: "./assets/recommendations/product-4.jpg",
      alt: "Structured cotton-linen overshirt jacket in warm muted terracotta clay",
    },
  ];

  const LOW_STOCK_THRESHOLD = 3;

  const formatPrice = (amount) => `\u20B9${amount.toLocaleString("en-IN")}`;

  document.addEventListener("DOMContentLoaded", () => {
    const productImage = document.getElementById("product-image");
    const thumbnailList = document.getElementById("thumbnail-list");
    const colourName = document.getElementById("selected-colour-name");
    const colourSwatches = document.getElementById("colour-swatches");
    const sizeOptions = document.getElementById("size-options");
    const stockStatus = document.getElementById("stock-status");
    const addToCartBtn = document.getElementById("add-to-cart");
    const feedback = document.getElementById("cart-feedback");
    const cartCountEl = document.getElementById("cart-count");
    const bagToggle = document.getElementById("bag-toggle");
    const bagPopover = document.getElementById("bag-popover");
    const bagClose = document.getElementById("bag-close");
    const bagItemsEl = document.getElementById("bag-items");
    const bagFooter = document.getElementById("bag-footer");
    const bagSubtotal = document.getElementById("bag-subtotal");
    const recTrack = document.getElementById("recommendations-track");
    const prevBtn = document.getElementById("carousel-prev");
    const nextBtn = document.getElementById("carousel-next");
    const menuToggle = document.getElementById("menu-toggle");
    const primaryNav = document.getElementById("primary-nav");

    if (!productImage || !colourSwatches || !sizeOptions || !addToCartBtn) {
      return;
    }

    let selectedColour = "ivory";
    let selectedSize = null;
    let addBtnTimer = null;
    const cart = [];
    const defaultAddBtnText = addToCartBtn.textContent.trim();
    const prefersReducedMotion = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const getCartQuantity = () =>
      cart.reduce((sum, item) => sum + item.quantity, 0);

    const setFeedback = (message, type = "") => {
      if (!feedback) return;
      feedback.textContent = message;
      feedback.className = "cart-feedback";
      if (type) {
        feedback.classList.add(`is-${type}`);
      }
    };

    const updateStockStatus = () => {
      if (!stockStatus) return;
      const variant = PRODUCT.variants[selectedColour];
      stockStatus.className = "stock-status";

      if (!selectedSize) {
        stockStatus.textContent = "Select a size to check availability";
        return;
      }

      const qty = variant.stock[selectedSize] ?? 0;
      if (qty === 0) {
        stockStatus.textContent = `Sold out in ${variant.label} / ${selectedSize}`;
        stockStatus.classList.add("is-sold-out");
      } else if (qty <= LOW_STOCK_THRESHOLD) {
        stockStatus.textContent = `Only ${qty} left in stock`;
        stockStatus.classList.add("is-low-stock");
      } else {
        stockStatus.textContent = `In stock (${qty} available)`;
        stockStatus.classList.add("is-in-stock");
      }
    };

    const renderColours = () => {
      colourSwatches.innerHTML = "";
      Object.entries(PRODUCT.variants).forEach(([key, variant]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "swatch-btn";
        btn.setAttribute("aria-label", `Colour: ${variant.label}`);
        btn.setAttribute("aria-pressed", String(key === selectedColour));

        const dot = document.createElement("span");
        dot.className = "swatch-fill";
        dot.style.backgroundColor = variant.swatch;
        btn.appendChild(dot);

        btn.addEventListener("click", () => selectColour(key));
        colourSwatches.appendChild(btn);
      });
    };

    const renderThumbnails = () => {
      if (!thumbnailList) return;
      thumbnailList.innerHTML = "";
      Object.entries(PRODUCT.variants).forEach(([key, variant]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thumbnail-btn";
        btn.setAttribute("aria-label", `View ${variant.label} shirt`);
        btn.setAttribute("aria-pressed", String(key === selectedColour));

        const img = document.createElement("img");
        img.src = variant.image;
        img.alt = "";
        img.width = 162;
        img.height = 216;
        btn.appendChild(img);

        btn.addEventListener("click", () => selectColour(key));
        thumbnailList.appendChild(btn);
      });
    };

    const renderSizes = () => {
      const variant = PRODUCT.variants[selectedColour];
      sizeOptions.innerHTML = "";

      PRODUCT.sizes.forEach((size) => {
        const stock = variant.stock[size] ?? 0;
        const isAvailable = stock > 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "size-btn";
        btn.disabled = !isAvailable;
        btn.setAttribute("aria-pressed", String(isAvailable && size === selectedSize));
        btn.setAttribute(
          "aria-label",
          isAvailable
            ? `Size ${size}, ${stock} available`
            : `Size ${size}, sold out`
        );

        const labelSpan = document.createElement("span");
        labelSpan.className = "size-btn-label";
        labelSpan.textContent = size;
        btn.appendChild(labelSpan);

        if (!isAvailable) {
          const noteSpan = document.createElement("span");
          noteSpan.className = "size-btn-note";
          noteSpan.textContent = "SOLD OUT";
          btn.appendChild(noteSpan);
        }

        btn.addEventListener("click", () => selectSize(size));
        sizeOptions.appendChild(btn);
      });
    };

    const selectColour = (colourKey) => {
      const nextVariant = PRODUCT.variants[colourKey];
      if (!nextVariant || colourKey === selectedColour) return;

      selectedColour = colourKey;

      // Reset previously selected size if it is unavailable in the new colour
      if (selectedSize && (nextVariant.stock[selectedSize] ?? 0) === 0) {
        selectedSize = null;
        setFeedback(`That size is sold out in ${nextVariant.label}. Please choose another size.`);
      } else {
        setFeedback("");
      }

      productImage.classList.add("is-switching");
      productImage.src = nextVariant.image;
      productImage.alt = nextVariant.alt;
      window.setTimeout(() => productImage.classList.remove("is-switching"), 180);

      if (colourName) {
        colourName.textContent = nextVariant.label;
      }

      renderColours();
      renderThumbnails();
      renderSizes();
      updateStockStatus();
    };

    const selectSize = (size) => {
      const variant = PRODUCT.variants[selectedColour];
      if ((variant.stock[size] ?? 0) === 0) return;

      selectedSize = size;
      setFeedback("");
      renderSizes();
      updateStockStatus();
    };

    const updateBagUI = () => {
      const totalItems = getCartQuantity();
      if (cartCountEl) {
        cartCountEl.textContent = String(totalItems);
      }
      if (bagToggle) {
        const label = totalItems === 1 ? "1 item" : `${totalItems} items`;
        bagToggle.setAttribute("aria-label", `Shopping bag, ${label}`);
      }
      if (!bagItemsEl || !bagFooter || !bagSubtotal) return;

      bagItemsEl.innerHTML = "";
      if (cart.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "bag-empty";
        emptyMsg.textContent = "Your bag is currently empty.";
        bagItemsEl.appendChild(emptyMsg);
        bagFooter.hidden = true;
        return;
      }

      let subtotal = 0;
      cart.forEach((item) => {
        const lineTotal = item.price * item.quantity;
        subtotal += lineTotal;

        const row = document.createElement("div");
        row.className = "bag-item";

        const left = document.createElement("div");
        const title = document.createElement("div");
        title.textContent = item.name;
        const meta = document.createElement("div");
        meta.className = "bag-item-meta";
        meta.textContent = `${item.colourLabel} / ${item.size} \u00D7 ${item.quantity}`;
        left.append(title, meta);

        const price = document.createElement("span");
        price.className = "bag-item-price";
        price.textContent = formatPrice(lineTotal);

        row.append(left, price);
        bagItemsEl.appendChild(row);
      });

      bagSubtotal.textContent = formatPrice(subtotal);
      bagFooter.hidden = false;
    };

    const restartClassAnimation = (el, className) => {
      if (!el) return;
      el.classList.remove(className);
      // Force reflow so rapid repeated additions retrigger cleanly
      void el.offsetWidth;
      el.classList.add(className);
    };

    const flashAddButton = () => {
      window.clearTimeout(addBtnTimer);
      addToCartBtn.textContent = "Added to Cart";
      addBtnTimer = window.setTimeout(() => {
        addToCartBtn.textContent = defaultAddBtnText;
      }, 1500);
    };

    const animateBagArrival = () => {
      updateBagUI();
      if (!prefersReducedMotion()) {
        restartClassAnimation(bagToggle, "is-receiving");
        restartClassAnimation(cartCountEl, "is-popping");
      }
    };

    const launchFlyToCart = (onArrive) => {
      const targetEl = bagToggle?.querySelector("svg") || bagToggle;
      if (
        !targetEl ||
        prefersReducedMotion() ||
        typeof Element.prototype.animate !== "function"
      ) {
        onArrive();
        return;
      }

      const sourceRect = productImage.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (sourceRect.width === 0 || targetRect.width === 0) {
        onArrive();
        return;
      }

      const cloneWidth = Math.min(120, Math.max(72, sourceRect.width * 0.28));
      const cloneHeight = cloneWidth * (4 / 3);
      const startX = sourceRect.left + sourceRect.width / 2;
      const startY = sourceRect.top + sourceRect.height / 2;
      const endX = targetRect.left + targetRect.width / 2;
      const endY = targetRect.top + targetRect.height / 2;

      const ctrlX = startX + (endX - startX) * 0.45;
      const ctrlY = Math.min(startY, endY) - Math.min(140, Math.max(70, Math.abs(endX - startX) * 0.22));

      const clone = document.createElement("img");
      clone.src = productImage.currentSrc || productImage.src;
      clone.alt = "";
      clone.setAttribute("aria-hidden", "true");
      clone.className = "fly-to-cart-clone";
      clone.style.width = `${cloneWidth}px`;
      clone.style.height = `${cloneHeight}px`;
      clone.style.left = `${-cloneWidth / 2}px`;
      clone.style.top = `${-cloneHeight / 2}px`;
      document.body.appendChild(clone);

      // Sample quadratic Bezier curve for a smooth natural arc
      const steps = 12;
      const keyframes = [];
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const inv = 1 - t;
        const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
        const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
        const scale = 1 - 0.72 * t;
        const opacity = t < 0.7 ? 0.96 - 0.14 * t : 0.86 - ((t - 0.7) / 0.3) * 0.76;
        const radius = 2 + 48 * t;
        keyframes.push({
          transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
          borderRadius: `${radius.toFixed(1)}%`,
          opacity: Number(opacity.toFixed(3)),
        });
      }

      let finished = false;
      const cleanup = () => {
        if (finished) return;
        finished = true;
        clone.remove();
        onArrive();
      };

      const animation = clone.animate(keyframes, {
        duration: 660,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      });

      animation.addEventListener("finish", cleanup, { once: true });
      animation.addEventListener("cancel", cleanup, { once: true });
      // Safety cleanup in case the tab is backgrounded mid-flight
      window.setTimeout(cleanup, 850);
    };

    const handleAddToCart = () => {
      const variant = PRODUCT.variants[selectedColour];
      if (!variant) {
        setFeedback("Please select a colour before adding to cart.", "error");
        return;
      }

      if (!selectedSize) {
        setFeedback("Please select an available size first.", "error");
        return;
      }

      // Revalidate against source inventory instead of relying only on disabled UI state
      const available = variant.stock[selectedSize] ?? 0;
      if (available <= 0) {
        setFeedback(`Sorry, ${variant.label} / ${selectedSize} is sold out.`, "error");
        selectedSize = null;
        renderSizes();
        updateStockStatus();
        return;
      }

      const existing = cart.find(
        (item) => item.colour === selectedColour && item.size === selectedSize
      );
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({
          name: PRODUCT.name,
          colour: selectedColour,
          colourLabel: variant.label,
          size: selectedSize,
          price: PRODUCT.price,
          quantity: 1,
        });
      }

      flashAddButton();
      setFeedback(
        `Added ${PRODUCT.name} (${variant.label}, ${selectedSize}) to your bag.`,
        "success"
      );
      launchFlyToCart(animateBagArrival);
    };

    const renderRecommendations = () => {
      if (!recTrack) return;
      recTrack.innerHTML = "";

      RECOMMENDATIONS.forEach((item) => {
        const card = document.createElement("article");
        card.className = "rec-card";

        const media = document.createElement("div");
        media.className = "rec-card-media";

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.alt;
        img.width = 864;
        img.height = 1152;
        img.loading = "lazy";
        media.appendChild(img);

        const body = document.createElement("div");
        body.className = "rec-card-body";

        const category = document.createElement("p");
        category.className = "rec-card-category";
        category.textContent = item.category;

        const title = document.createElement("h3");
        title.className = "rec-card-title";
        title.textContent = item.name;

        const price = document.createElement("p");
        price.className = "rec-card-price";
        price.textContent = formatPrice(item.price);

        body.append(category, title, price);
        card.append(media, body);
        recTrack.appendChild(card);
      });
    };

    const updateCarouselButtons = () => {
      if (!recTrack || !prevBtn || !nextBtn) return;
      const maxScroll = Math.max(0, recTrack.scrollWidth - recTrack.clientWidth);
      prevBtn.disabled = recTrack.scrollLeft <= 2;
      nextBtn.disabled = recTrack.scrollLeft >= maxScroll - 2;
    };

    const scrollRecommendations = (direction) => {
      if (!recTrack) return;
      const firstCard = recTrack.querySelector(".rec-card");
      const gap = parseFloat(window.getComputedStyle(recTrack).gap) || 16;
      const step = firstCard ? firstCard.getBoundingClientRect().width + gap : 300;
      recTrack.scrollBy({ left: direction * step, behavior: "smooth" });
    };

    const closeBagPopover = () => {
      if (!bagPopover || !bagToggle) return;
      bagPopover.hidden = true;
      bagToggle.setAttribute("aria-expanded", "false");
    };

    const closeMobileMenu = () => {
      if (!primaryNav || !menuToggle) return;
      primaryNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    };

    addToCartBtn.addEventListener("click", handleAddToCart);

    if (prevBtn && nextBtn && recTrack) {
      prevBtn.addEventListener("click", () => scrollRecommendations(-1));
      nextBtn.addEventListener("click", () => scrollRecommendations(1));
      recTrack.addEventListener("scroll", updateCarouselButtons, { passive: true });
      window.addEventListener("resize", updateCarouselButtons);
    }

    if (menuToggle && primaryNav) {
      menuToggle.addEventListener("click", () => {
        const willOpen = !primaryNav.classList.contains("is-open");
        primaryNav.classList.toggle("is-open", willOpen);
        menuToggle.setAttribute("aria-expanded", String(willOpen));
        menuToggle.setAttribute(
          "aria-label",
          willOpen ? "Close navigation menu" : "Open navigation menu"
        );
      });

      primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileMenu);
      });
    }

    if (bagToggle && bagPopover) {
      bagToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = bagPopover.hidden;
        bagPopover.hidden = !willOpen;
        bagToggle.setAttribute("aria-expanded", String(willOpen));
      });

      if (bagClose) {
        bagClose.addEventListener("click", closeBagPopover);
      }

      document.addEventListener("click", (event) => {
        if (!bagPopover.hidden && !bagPopover.contains(event.target) && !bagToggle.contains(event.target)) {
          closeBagPopover();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeBagPopover();
        closeMobileMenu();
      }
    });

    // Initial render
    renderColours();
    renderThumbnails();
    renderSizes();
    updateStockStatus();
    renderRecommendations();
    updateBagUI();
    window.requestAnimationFrame(updateCarouselButtons);
  });
})();
