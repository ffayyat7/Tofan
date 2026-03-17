// Minimal e-commerce JS: products, cart (localStorage), cart UI
const DEFAULT_PRODUCTS = [
  {id: 'ts1', name: 'Classic Tee — White', price: 24.00, img: 'https://picsum.photos/id/1011/800/800', sizes: ['S','M','L'], colors: ['White','Black']},
  {id: 'ts2', name: 'Classic Tee — Black', price: 24.00, img: 'https://picsum.photos/id/1012/800/800', sizes: ['S','M','L'], colors: ['Black','Gray']},
  {id: 'hd1', name: 'Cozy Hoodie — Gray', price: 48.00, img: 'https://picsum.photos/id/1013/800/800', sizes: ['M','L','XL'], colors: ['Gray','Black']},
  {id: 'hd2', name: 'Cozy Hoodie — Navy', price: 48.00, img: 'https://picsum.photos/id/1015/800/800', sizes: ['M','L','XL'], colors: ['Navy','White']},
  {id: 'ts3', name: 'Pocket Tee — Olive', price: 26.00, img: 'https://picsum.photos/id/1016/800/800', sizes: ['S','M','L'], colors: ['Olive','Beige']},
  {id: 'ts4', name: 'Oversized Tee — Sand', price: 28.00, img: 'https://picsum.photos/id/1018/800/800', sizes: ['M','L','XL'], colors: ['Sand','Brown']}
];

function getProducts(){
  try{
    const stored = JSON.parse(localStorage.getItem('products'));
    if(Array.isArray(stored) && stored.length) return stored;
  }catch(_){ }
  return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
}

function saveProducts(products){
  localStorage.setItem('products', JSON.stringify(products));
}

function findProduct(id){
  return getProducts().find(x=>x.id===id);
}

// Cart stored as {id: qty}
function loadCart(){
  try{ return JSON.parse(localStorage.getItem('cart'))||{} }catch(e){return{}}
}
function saveCart(cart){ localStorage.setItem('cart', JSON.stringify(cart)); updateCartCount(); }

function updateCartCount(){
  const cart = loadCart();
  const count = Object.values(cart).reduce((s,n)=>s+n,0);
  document.querySelectorAll('#cart-count').forEach(el=>el.textContent = count);
}

function ensureIdUnique(id){
  const products = getProducts();
  return !products.some(p=>p.id===id);
}

function addProduct(product){
  const products = getProducts();
  products.push(product);
  saveProducts(products);
}

function removeProduct(id){
  const products = getProducts().filter(p=>p.id!==id);
  saveProducts(products);
}

function updateProduct(id, updates){
  const products = getProducts().map(p=>p.id===id?{...p,...updates}:p);
  saveProducts(products);
}

function makeCartKey(id, size, color){
  // Include size/color in the cart key to allow variant tracking
  const parts = [id];
  if(size) parts.push(size);
  if(color) parts.push(color);
  return parts.join('::');
}

function parseCartKey(key){
  const [id, size, color] = key.split('::');
  return {id, size, color};
}

function addToCart(id, size, color){
  const key = makeCartKey(id, size, color);
  const cart = loadCart();
  cart[key] = (cart[key]||0)+1;
  saveCart(cart);
  flashAdded();
}

function removeFromCart(id){
  const cart = loadCart();
  delete cart[id];
  saveCart(cart);
  renderCartItems();
}

function setQty(id, qty){
  const cart = loadCart();
  if(qty<=0) delete cart[id]; else cart[id]=qty;
  saveCart(cart);
  renderCartItems();
}

function cartTotal(){
  const cart = loadCart();
  let total = 0;
  for(const key in cart){
    const {id} = parseCartKey(key);
    const p = findProduct(id);
    if(p) total += p.price * cart[key];
  }
  return total;
}

function formatPrice(v){ return '$'+v.toFixed(2); }

function getQueryParam(name){
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function renderProductPage(){
  const detail = document.getElementById('product-detail');
  if(!detail) return;

  const id = getQueryParam('id');
  if(!id){
    detail.innerHTML = '<p>Product not found.</p>';
    return;
  }

  const p = findProduct(id);
  if(!p){
    detail.innerHTML = '<p>Product not found.</p>';
    return;
  }

  detail.innerHTML = `
    <div class="product-detail">
      <div class="product-detail-img"><img src="${p.img}" alt="${p.name}"></div>
      <div class="product-detail-meta">
        <h1>${p.name}</h1>
        <div class="price">${formatPrice(p.price)}</div>
        <p class="product-description">A high-quality, minimalist product you’ll love.</p>
        ${p.sizes?`<label>Size<select id="product-size">${p.sizes.map(s=>`<option value="${s}">${s}</option>`).join('')}</select></label>`:''}
        ${p.colors?`<label>Color<select id="product-color">${p.colors.map(c=>`<option value="${c}">${c}</option>`).join('')}</select></label>`:''}
        <button class="btn" id="product-add" data-id="${p.id}">Add to cart</button>
      </div>
    </div>
  `;

  detail.querySelector('#product-add').addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id;
    const sizeEl = document.getElementById('product-size');
    const colorEl = document.getElementById('product-color');
    const size = sizeEl ? sizeEl.value : undefined;
    const color = colorEl ? colorEl.value : undefined;
    addToCart(id, size, color);
  });
}

function renderProducts(){
  const grid = document.getElementById('product-grid');
  if(!grid) return;
  grid.innerHTML = '';
  getProducts().forEach(p=>{
    const card = document.createElement('article'); card.className='product';
    card.innerHTML = `
      <div class="img"><img src="${p.img}" alt="${p.name}"></div>
      <div class="meta">
        <div>
          <div class="title">${p.name}</div>
          <div class="price">${formatPrice(p.price)}</div>
        </div>
        <div class="product-actions">
          <a class="btn" href="product.html?id=${p.id}">View</a>
          <button class="add-btn" data-id="${p.id}">Add</button>
        </div>
      </div>`;
    grid.appendChild(card);
  });
  grid.addEventListener('click', e=>{
    const btn = e.target.closest('button[data-id]');
    if(!btn) return;
    addToCart(btn.dataset.id);
  });
}

function renderCartItems(){
  const el = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if(!el) return;
  const cart = loadCart();
  el.innerHTML = '';
  const keys = Object.keys(cart);
  if(keys.length===0){ el.innerHTML = '<p>Your cart is empty.</p>'; totalEl.textContent = formatPrice(0); return; }
  keys.forEach(key=>{
    const {id,size,color} = parseCartKey(key);
    const p = findProduct(id);
    if(!p) return;
    const item = document.createElement('div'); item.className='cart-item';
    item.innerHTML = `
      <div class="cart-item-meta">
        <img src="${p.img}" alt="${p.name}">
        <div style="flex:1">
          <div class="title">${p.name}</div>
          ${size?`<div class="muted">Size: ${size}</div>`:''}
          ${color?`<div class="muted">Color: ${color}</div>`:''}
          <div class="price">${formatPrice(p.price)}</div>
        </div>
      </div>
      <div class="qty">
        <button data-dec="${key}">-</button>
        <div>${cart[key]}</div>
        <button data-inc="${key}">+</button>
      </div>
      <div><button data-rem="${key}" class="add-btn">Remove</button></div>
    `;
    el.appendChild(item);
  });
  el.addEventListener('click', e=>{
    if(e.target.matches('[data-inc]')){ const key=e.target.dataset.inc; setQty(key, (loadCart()[key]||0)+1); }
    if(e.target.matches('[data-dec]')){ const key=e.target.dataset.dec; setQty(key, (loadCart()[key]||0)-1); }
    if(e.target.matches('[data-rem]')){ const key=e.target.dataset.rem; removeFromCart(key); }
  });
  if(totalEl) totalEl.textContent = formatPrice(cartTotal());
}

function flashAdded(){
  const original = document.title;
  document.title = 'Added to cart — ' + original;
  setTimeout(()=>document.title=original,900);
}

// Checkout form handling
function initCheckout(){
  const form = document.getElementById('checkout-form');
  const confirm = document.getElementById('order-confirm');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    // very simple validation handled by HTML
    const total = cartTotal();
    const cart = loadCart();
    if(Object.keys(cart).length===0){ alert('Your cart is empty.'); return; }
    // simulate order
    form.classList.add('hidden');
    confirm.classList.remove('hidden');
    confirm.innerHTML = `<div class="order-confirm"><h3>Order placed</h3><p>Thank you! Your order total is ${formatPrice(total)}.</p></div>`;
    localStorage.removeItem('cart');
    updateCartCount();
  });
}

function renderAdmin(){
  const root = document.getElementById('admin-products');
  if(!root) return;

  const products = getProducts();
  root.innerHTML = `
    <section class="admin-add">
      <h3>Add product</h3>
      <form id="admin-add-form" class="checkout-form">
        <label>Id<input name="id" required placeholder="unique-id"></label>
        <label>Name<input name="name" required></label>
        <label>Price<input name="price" type="number" step="0.01" required></label>
        <label>Image URL<input name="img" required></label>
        <label>Sizes (comma separated)<input name="sizes"></label>
        <label>Colors (comma separated)<input name="colors"></label>
        <button class="btn" type="submit">Add product</button>
      </form>
    </section>

    <section class="admin-list">
      <h3>Existing products</h3>
      <div id="admin-list"></div>
    </section>
  `;

  const form = root.querySelector('#admin-add-form');
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const data = new FormData(form);
    const id = (data.get('id')||'').trim();
    if(!id){ alert('Id is required'); return; }
    if(!ensureIdUnique(id)){
      alert('Id already exists');
      return;
    }
    const product = {
      id,
      name: (data.get('name')||'').trim(),
      price: parseFloat(data.get('price')||0) || 0,
      img: (data.get('img')||'').trim(),
      sizes: (data.get('sizes')||'').toString().split(',').map(s=>s.trim()).filter(Boolean),
      colors: (data.get('colors')||'').toString().split(',').map(s=>s.trim()).filter(Boolean),
    };
    addProduct(product);
    renderAdmin();
    renderProducts();
  });

  const list = root.querySelector('#admin-list');
  list.innerHTML = products.map(p=>{
    const sizes = (p.sizes||[]).join(', ');
    const colors = (p.colors||[]).join(', ');
    return `
      <div class="admin-product" data-id="${p.id}">
        <div><strong>${p.name}</strong> <span class="muted">(id: ${p.id})</span></div>
        <div>Price: ${formatPrice(p.price)}</div>
        <div class="admin-product-fields">
          <label>Sizes <input name="sizes" value="${sizes}"></label>
          <label>Colors <input name="colors" value="${colors}"></label>
        </div>
        <div class="admin-actions">
          <button class="btn admin-save" data-id="${p.id}">Save</button>
          <button class="btn muted admin-delete" data-id="${p.id}">Delete</button>
        </div>
      </div>
    `;
  }).join('');

  list.addEventListener('click', e=>{
    const id = e.target.dataset.id;
    if(!id) return;

    if(e.target.matches('.admin-delete')){
      if(confirm('Delete this product?')){
        removeProduct(id);
        renderAdmin();
        renderProducts();
      }
    }

    if(e.target.matches('.admin-save')){
      const node = e.target.closest('.admin-product');
      const sizes = node.querySelector('input[name="sizes"]').value.split(',').map(s=>s.trim()).filter(Boolean);
      const colors = node.querySelector('input[name="colors"]').value.split(',').map(s=>s.trim()).filter(Boolean);
      updateProduct(id, {sizes, colors});
      renderProducts();
      alert('Product updated');
    }
  });
}

// Common init
function init(){
  document.getElementById('year') && (document.getElementById('year').textContent = new Date().getFullYear());
  renderProductPage();
  renderProducts();
  renderCartItems();
  updateCartCount();
  initCheckout();
  renderAdmin();
}

document.addEventListener('DOMContentLoaded', init);
