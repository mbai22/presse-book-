document.addEventListener('DOMContentLoaded', () => {
  // Load partials
  const loadPartial = async (elementId, path) => {
    const target = document.getElementById(elementId);
    if (!target) return;
    try {
      const res = await fetch(path);
      target.innerHTML = await res.text();
    } catch (error) {
      console.error('Partial load failed:', path, error);
    }
  };

  loadPartial('header-placeholder', 'partials_header.html');
  loadPartial('footer-placeholder', 'partials_footer.html');

  // Page router by data attribute
  const page = document.body.getAttribute('data-page');

  // Home: render latest news
  if (page === 'home') {
    fetch('src/data/blog.json')
      .then(r => r.json())
      .then(data => {
        const container = document.getElementById('news');
        if (!container || !data.articles) return;
        container.innerHTML = data.articles.slice(0, 3).map(a => (
          `<div class="col-md-4">
            <div class="card h-100">
              <div class="card-body">
                <span class="badge badge-new mb-2">Nouveau</span>
                <h3 class="h5">${a.title}</h3>
                <p class="text-muted mb-0">${a.excerpt}</p>
              </div>
            </div>
          </div>`
        )).join('');
      })
      .catch(() => {});
  }

  // Blog page
  if (page === 'blog') {
    fetch('src/data/blog.json')
      .then(r => r.json())
      .then(data => {
        const container = document.getElementById('blog-list');
        if (!container || !data.articles) return;
        container.innerHTML = data.articles.map(a => (
          `<article class="card mb-3">
            <div class="card-body">
              <h3 class="h5 mb-1">${a.title}</h3>
              <small class="text-muted d-block mb-2">${a.date || ''}</small>
              <p class="mb-0">${a.excerpt}</p>
            </div>
          </article>`
        )).join('');
      })
      .catch(() => {});
  }

  // Galerie page: 10 images
  if (page === 'galerie') {
    const grid = document.getElementById('gallery-grid');
    if (grid) {
      const items = Array.from({ length: 10 }).map((_, i) => (
        `<img src="https://picsum.photos/seed/art${i}/600/600" alt="Photo ${i+1}" class="img-fluid rounded">`
      ));
      grid.innerHTML = items.map(img => `<div>${img}</div>`).join('');
    }
  }

  // Boutique: products and basic cart (localStorage)
  if (page === 'boutique') {
    const productsContainer = document.getElementById('products');
    const cartCountEl = document.getElementById('cart-count');
    const getCart = () => JSON.parse(localStorage.getItem('cart') || '[]');
    const setCart = (c) => localStorage.setItem('cart', JSON.stringify(c));
    const updateCartCount = () => {
      const total = getCart().reduce((sum, item) => sum + item.quantity, 0);
      if (cartCountEl) cartCountEl.textContent = String(total);
    };
    const addToCart = (product) => {
      const cart = getCart();
      const existing = cart.find(i => i.id === product.id);
      if (existing) existing.quantity += 1; else cart.push({ ...product, quantity: 1 });
      setCart(cart);
      updateCartCount();
    };

    fetch('src/data/products.json')
      .then(r => r.json())
      .then(data => {
        if (!productsContainer) return;
        productsContainer.innerHTML = data.products.map(p => (
          `<div class="col-md-4">
            <div class="card h-100 shop-card">
              <img src="${p.image}" alt="${p.name}" class="card-img-top"/>
              <div class="card-body d-flex flex-column">
                <h3 class="h6">${p.name}</h3>
                <div class="price mb-3">${p.price.toFixed(2)} €</div>
                <button class="btn btn-primary mt-auto" data-id="${p.id}">Ajouter au panier</button>
              </div>
            </div>
          </div>`
        )).join('');

        productsContainer.addEventListener('click', (e) => {
          const target = e.target;
          if (target && target.matches('button[data-id]')) {
            const id = target.getAttribute('data-id');
            const product = data.products.find(x => String(x.id) === String(id));
            if (product) addToCart(product);
          }
        });

        updateCartCount();
      })
      .catch(() => {});
  }

  // Vidéos
  if (page === 'videos') {
    const videos = [
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'https://www.youtube.com/embed/oHg5SJYRHA0',
      'https://www.youtube.com/embed/3GwjfUFyY6M'
    ];
    const container = document.getElementById('videos-container');
    if (container) {
      container.innerHTML = videos.map(src => (
        `<div class="col-md-4">
          <div class="video-embed">
            <iframe src="${src}" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        </div>`
      )).join('');
    }
  }
});
