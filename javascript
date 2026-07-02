// Kategori Dropdown
const categoryBtn = document.querySelector('.category-btn');
const categoryDropdown = document.getElementById('categoryDropdown');

categoryBtn.addEventListener('click', () => {
  categoryDropdown.style.display = categoryDropdown.style.display === 'block' ? 'none' : 'block';
});

window.addEventListener('click', function(e) {
  if (!e.target.closest('.category-wrapper')) {
    categoryDropdown.style.display = 'none';
  }
});

// Load Produk
async function loadProducts() {
  const res = await fetch('https://fakestoreapi.com/products');
  const data = await res.json();
  const output = document.getElementById('output');

  const locations = ['Jakarta', 'Bandung', 'Surabaya', 'Depok', 'Medan'];

  data.forEach(product => {
    const isDiscount = Math.random() < 0.5;
    const originalPrice = product.price * 15000;
    const discountPrice = originalPrice * 0.7;
    const location = locations[Math.floor(Math.random() * locations.length)];
    
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="image-wrapper">
        <img src="${product.image}" alt="${product.title}">
      </div>
      <div class="content">
        <div class="title">${product.title}</div>
        <div class="price">
          Rp ${isDiscount ? discountPrice.toLocaleString('id-ID') : originalPrice.toLocaleString('id-ID')}
          ${isDiscount ? `<span><s>Rp ${originalPrice.toLocaleString('id-ID')}</s> 30%</span>` : ''}
        </div>
        <div class="location">📍${location}</div>
        <div class="rating">⭐ ${product.rating.rate} | ${product.rating.count} terjual</div>
      </div>
    `;
    card.onclick = () => showDetail(product, isDiscount, originalPrice, discountPrice, location);
    output.appendChild(card);
  });
}

function showDetail(product, isDiscount, originalPrice, discountPrice, location) {
  const modal = document.getElementById('productModal');
  const modalContent = document.getElementById('modalContent');

  modalContent.innerHTML = `
    <span class="close-btn" onclick="closeModal()">×</span>
    <img src="${product.image}" alt="${product.title}">
    <div class="modal-details">
      <h2>${product.title}</h2>
      <p>⭐ ${product.rating.rate} | ${product.rating.count} terjual</p>
      <div class="price">
        Rp ${isDiscount ? discountPrice.toLocaleString('id-ID') : originalPrice.toLocaleString('id-ID')}
        ${isDiscount ? `<span><s>Rp ${originalPrice.toLocaleString('id-ID')}</s> 30%</span>` : ''}
      </div>
      <p>📍 ${location}</p>
      <p>${product.description}</p>
      <button class="buy-btn">+ Keranjang</button>
    </div>
  `;
  modal.style.display = 'flex';
}

function closeModal() {
  document.getElementById('productModal').style.display = 'none';
}

// Jalankan
loadProducts();
async function fetchProducts() {
  const response = await fetch('https://fakestoreapi.com/products');
  const products = await response.json();
  displayProducts(products);
}

function displayProducts(products) {
  const productList = document.getElementById('product-list');
  products.forEach(product => {
      const productCard = `
          <div class="bg-white p-4 rounded-lg shadow-md">
              <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-cover rounded">
              <h2 class="text-lg font-bold mt-2">${product.title}</h2>
              <p class="text-gray-700">${product.description}</p>
              <p class="text-blue-600 font-bold mt-2">$${product.price}</p>
          </div>
      `;
      productList.innerHTML += productCard;
  });
}

fetchProducts();

function checkout() {
  if (cart.length === 0) return alert('Keranjang kosong!');
  // Simpan keranjang ke localStorage
  localStorage.setItem('cart', JSON.stringify(cart));
  window.location.href = 'checkout.html'; // Pindah ke halaman checkout
}

document.getElementById('searchInput').addEventListener('input', function () {
  const keyword = this.value.toLowerCase();
  const content = document.getElementById('content');
  
  if (!allProducts.length) return;

  // Navigasi ke halaman shop jika belum di sana
  if (!document.getElementById('productGrid')) {
    navigate('shop');
  }

  const filtered = allProducts.filter(product =>
    product.title.toLowerCase().includes(keyword)
  );

  displayProducts(filtered);
});
