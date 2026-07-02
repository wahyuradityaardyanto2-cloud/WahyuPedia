 let allProducts = [];
    let cart = [];
    let currentProduct = null;
    let userProfile = {
      name: "Wahyu Raditya Ardyanto",
      email: "wahyuradityaardyanto2@gmail.com",
      phone: "081315130851",
      address: "Pekapuran, kp.setu golf Rt 4 Rw 8",
      orders: [
        { id: 1, date: "2023-05-15", total: 450000, status: "Selesai" },
        { id: 2, date: "2023-06-20", total: 320000, status: "Dikirim" },
        { id: 3, date: "2025-07-05", total: 275000, status: "Diproses" }
      ]
    };

    async function loadProducts() {
      const res = await fetch('https://fakestoreapi.com/products');
      const data = await res.json();
      const discountIds = [1, 3, 7];
      allProducts = data.map(p => {
        const isDiscounted = discountIds.includes(p.id);
        const dp = isDiscounted ? 10 : 0;
        const price = p.price * (1 - dp/100);
        return { ...p, discountPercent: dp, originalPrice: p.price, price, stok: 1 + Math.floor(Math.random() * 9) };
      });
    }

    function formatRupiah(num) {
      return 'Rp ' + (num * 15000).toLocaleString('id-ID');
    }

    function displayProducts(products) {
      const grid = document.getElementById('productGrid');
      if (!grid) return;
      grid.innerHTML = '';
      const locations = ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Bekasi'];
      products.forEach(p => {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-xl shadow hover:shadow-lg p-4 cursor-pointer flex flex-col justify-between transition-all hover:-translate-y-1';
        card.innerHTML = `
          <div class="h-48 flex justify-center mb-3 relative">
            <img src="${p.image}" class="h-full object-contain" alt="${p.title}" />
            ${p.discountPercent > 0 ? `
              <span class="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                -${p.discountPercent}%
              </span>` : ''}
          </div>
          <h3 class="font-bold text-sm mb-2 line-clamp-2 min-h-[2.5rem]">${p.title}</h3>
          ${p.discountPercent > 0 ? `
            <div class="flex items-center gap-2 mb-1">
              <p class="text-red-600 font-bold">${formatRupiah(p.price)}</p>
              <p class="text-sm text-gray-500 line-through">${formatRupiah(p.originalPrice)}</p>
            </div>` : `<p class="text-red-600 font-semibold mb-1">${formatRupiah(p.price)}</p>`}
          <div class="flex justify-between items-center">
            <p class="text-xs text-green-600">${p.category}</p>
            <p class="text-xs text-gray-500">📍 ${locations[Math.floor(Math.random() * locations.length)]}</p>
          </div>
        `;
        card.onclick = () => showDetail(p);
        grid.appendChild(card);
      });
    }

    function changeQuantity(amount) {
      const input = document.getElementById('quantityInput');
      let newValue = parseInt(input.value) + amount;
      if (newValue < 1) newValue = 1;
      if (currentProduct && newValue > currentProduct.stok) {
        alert('Stok tidak mencukupi');
        newValue = currentProduct.stok;
      }
      input.value = newValue;
      updateSubtotal();
    }

    function updateSubtotal() {
      if (!currentProduct) return;
      const qty = parseInt(document.getElementById('quantityInput').value);
      const subtotal = currentProduct.price * qty;
      document.getElementById('subtotalPrice').textContent = formatRupiah(subtotal);
    }

    function buyNow() {
      addToCart();
      toggleCart();
      closeModal();
      navigate('checkout');
    }

    function showDetail(p) {
      currentProduct = p;
      document.getElementById('modalImage').src = p.image;
      document.getElementById('modalTitle').innerText = p.title;
      document.getElementById('modalCategory').innerText = p.category;
      document.getElementById('modalDescription').innerText = p.description;
      
      document.getElementById('modalPrice').innerHTML = p.discountPercent > 0
        ? `
          <div class="flex items-center gap-3">
            <span class="text-2xl font-bold text-red-600">${formatRupiah(p.price)}</span>
            <span class="line-through text-gray-500">${formatRupiah(p.originalPrice)}</span>
            <span class="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">-${p.discountPercent}%</span>
          </div>
        `
        : `<span class="text-2xl font-bold text-red-600">${formatRupiah(p.price)}</span>`;
      
      document.getElementById('stokInfo').innerText = 'Tersisa ' + p.stok + ' buah';
      document.getElementById('quantityInput').value = 1;
      updateSubtotal();
      
      const modal = document.getElementById('productModal');
      modal.classList.remove('hidden');
    }

    function closeModal() {
      document.getElementById('productModal').classList.add('hidden');
    }

    function addToCart() {
      const qty = parseInt(document.getElementById('quantityInput').value);
      if (qty > currentProduct.stok) { alert('Stok tidak cukup'); return; }
      cart.push({ ...currentProduct, quantity: qty });
      updateCart();
      closeModal();
    }

    function updateCart() {
      document.getElementById('cartCount').innerText = `(${cart.length})`;
      const container = document.getElementById('cartItems');
      container.innerHTML = '';
      cart.forEach(i => {
        container.innerHTML += `
          <div class="flex items-center mb-4 gap-4">
            <img src="${i.image}" class="w-12 h-12 object-cover rounded" alt="${i.title}" />
            <div class="flex-1">
              <p class="font-semibold text-sm">${i.title} x${i.quantity}</p>
              <p class="text-red-600 text-sm font-semibold">${formatRupiah(i.price * i.quantity)}</p>
            </div>
          </div>
        `;
      });
    }

    function toggleCart() {
      document.getElementById('cartSidebar').classList.toggle('translate-x-full');
    }

    function filterCategory(c) {
      displayProducts(c === 'all' ? allProducts : allProducts.filter(p => p.category === c));
    }

    function handleSearch() {
      const q = document.getElementById('searchInput').value.toLowerCase();
      displayProducts(allProducts.filter(p => p.title.toLowerCase().includes(q)));
    }

    function navigate(page) {
      const content = document.getElementById('content');
      content.innerHTML = '';
      if (page === 'home') {
        content.innerHTML = `
          <section class="text-center py-12">
            <img src="wp.png" class="mx-auto mb-6 w-40 h-40 object-contain animate-bounce" alt="Logo" />
            <h1 class="text-4xl font-bold text-green-600 mb-2">Selamat Datang</h1>
            <p class="text-gray-600">Temukan produk favoritmu di sini</p>
            <button onclick="navigate('shop')" class="mt-6 px-6 py-3 bg-green-600 text-white rounded-full hover:bg-green-700">Belanja Sekarang</button>
          </section>
          <section class="mt-12">
            <h2 class="text-2xl font-bold text-green-700 mb-4">Produk Unggulan</h2>
            <div id="productGrid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"></div>
          </section>
        `;
        displayProducts(allProducts.slice(0,4));
      } else if (page === 'shop') {
        content.innerHTML = `
          <section class="mb-6">
            <div class="flex flex-wrap gap-3 mb-4">
              <button onclick="filterCategory('all')" class="px-4 py-2 bg-green-600 text-white rounded-full">Semua</button>
              <button onclick="filterCategory('men\'s clothing')" class="px-4 py-2 border border-green-600 text-green-600 rounded-full">Pakaian Pria</button>
              <button onclick="filterCategory('women\'s clothing')" class="px-4 py-2 border border-green-600 text-green-600 rounded-full">Pakaian Wanita</button>
              <button onclick="filterCategory('jewelery')" class="px-4 py-2 border border-green-600 text-green-600 rounded-full">Perhiasan</button>
              <button onclick="filterCategory('electronics')" class="px-4 py-2 border border-green-600 text-green-600 rounded-full">Elektronik</button>
            </div>
            <div id="productGrid" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"></div>
          </section>
        `;
        displayProducts(allProducts);
      } else if (page === 'about') {
        content.innerHTML = `
          <section class="max-w-2xl mx-auto text-center py-12">
            <h2 class="text-3xl font-bold text-green-700 mb-4">Tentang Kami</h2>
            <p class="text-gray-700 leading-relaxed">
              Kami adalah toko online yang berkomitmen menyediakan produk berkualitas tinggi dengan pelayanan terbaik.
              Belanja mudah, cepat, dan aman adalah prioritas kami.
            </p>
          </section>`;
      } else if (page === 'profile') {
        content.innerHTML = `
          <section class="max-w-4xl mx-auto py-8">
            <div class="bg-white rounded-xl shadow-lg overflow-hidden">
              <!-- Header Profil -->
              <div class="bg-green-600 p-6 text-white">
                <div class="flex items-center gap-4">
                  <div class="w-20 h-20 rounded-full bg-white flex items-center justify-center text-green-600 text-3xl font-bold">
                    ${userProfile.name.charAt(0)}
                  </div>
                  <div>
                    <h2 class="text-2xl font-bold">${userProfile.name}</h2>
                    <p class="text-green-100">${userProfile.email}</p>
                  </div>
                </div>
              </div>
              
              <!-- Konten Profil -->
              <div class="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <!-- Informasi Pribadi -->
                <div class="md:col-span-2">
                  <h3 class="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Informasi Pribadi</h3>
                  <div class="space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-500">Nama Lengkap</label>
                      <p class="mt-1 text-gray-800">${userProfile.name}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-500">Email</label>
                      <p class="mt-1 text-gray-800">${userProfile.email}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-500">Nomor Telepon</label>
                      <p class="mt-1 text-gray-800">${userProfile.phone}</p>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-500">Alamat</label>
                      <p class="mt-1 text-gray-800">${userProfile.address}</p>
                    </div>
                    <button class="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                      Edit Profil
                    </button>
                  </div>
                </div>
                
                <!-- Riwayat Pesanan -->
                <div>
                  <h3 class="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Riwayat Pesanan</h3>
                  <div class="space-y-4">
                    ${userProfile.orders.map(order => `
                      <div class="border rounded-lg p-3">
                        <div class="flex justify-between items-start">
                          <div>
                            <p class="font-semibold">Order #${order.id}</p>
                            <p class="text-sm text-gray-500">${order.date}</p>
                          </div>
                          <span class="text-xs px-2 py-1 rounded-full ${
                            order.status === 'Selesai' ? 'bg-green-100 text-green-800' : 
                            order.status === 'Dikirim' ? 'bg-blue-100 text-blue-800' : 
                            'bg-yellow-100 text-yellow-800'
                          }">
                            ${order.status}
                          </span>
                        </div>
                        <p class="mt-2 text-right font-bold text-green-600">${formatRupiah(order.total)}</p>
                      </div>
                    `).join('')}
                    <button onclick="navigate('shop')" class="w-full mt-4 px-4 py-2 border border-green-600 text-green-600 rounded-lg hover:bg-green-50">
                      Lihat Semua Pesanan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>`;
      } else if (page === 'checkout') {
        let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        content.innerHTML = `
          <section class="w-full bg-gray-100 py-16 px-6">
            <div class="max-w-screen-xl mx-auto flex flex-col md:flex-row gap-10">
              
              <!-- Ringkasan Pesanan -->
              <div class="w-full md:w-1/3 bg-white rounded-xl shadow-lg p-8">
                <h3 class="text-2xl font-bold mb-6 text-center text-green-700">Ringkasan Pesanan</h3>
                <div class="space-y-4">
                  ${cart.map(item => `
                    <div class="flex items-center justify-between border-b pb-4">
                      <img src="${item.image}" class="w-16 h-16 object-cover rounded-lg" />
                      <div class="flex-1 ml-4">
                        <p class="font-semibold text-gray-800">${item.title}</p>
                        <p class="text-sm text-gray-500">x${item.quantity}</p>
                      </div>
                      <div class="font-bold text-red-600 text-right">${formatRupiah(item.price * item.quantity)}</div>
                    </div>
                  `).join('')}
                </div>
                <div class="mt-6 text-right text-xl font-bold text-green-700">Total: ${formatRupiah(total)}</div>
              </div>
      
              <!-- Form Pemesanan -->
              <div class="w-full md:w-2/3 bg-white rounded-xl shadow-lg p-8">
                <h3 class="text-2xl font-bold mb-6 text-center text-green-700">Informasi Pengiriman</h3>
                <form class="space-y-6 text-base">
                  <div class="flex flex-col border-b pb-5">
                    <label class="font-semibold text-gray-700 mb-2">Nama Lengkap</label>
                    <input type="text" placeholder="Nama penerima" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500" value="${userProfile.name}" />
                  </div>
                  <div class="flex flex-col border-b pb-5">
                    <label class="font-semibold text-gray-700 mb-2">Alamat Lengkap</label>
                    <textarea placeholder="Jl. Contoh No. 123, Kecamatan, Kota" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500" rows="3">${userProfile.address}</textarea>
                  </div>
                  <div class="flex flex-col border-b pb-5">
                    <label class="font-semibold text-gray-700 mb-2">No. Telepon</label>
                    <input type="tel" placeholder="08xxxxxxxxxx" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500" value="${userProfile.phone}" />
                  </div>
      
                  <!-- Pilihan Metode Pembayaran -->
                  <div class="flex flex-col border-b pb-5">
                    <label class="font-semibold text-gray-700 mb-2">Metode Pembayaran</label>
                    <select class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500">
                      <option value="transfer">Transfer Bank</option>
                      <option value="cod">Bayar di Tempat (COD)</option>
                      <option value="e-wallet">E-Wallet (Gopay, OVO, dll.)</option>
                    </select>
                  </div>
      
                  <!-- Pilihan Kurir Pengiriman -->
                  <div class="flex flex-col border-b pb-5">
                    <label class="font-semibold text-gray-700 mb-2">Pilih Kurir Pengiriman</label>
                    <select class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500">
                      <option value="jne">JNE</option>
                      <option value="tiki">TIKI</option>
                      <option value="pos">POS Indonesia</option>
                    </select>
                  </div>
      
                  <!-- Estimasi Ongkos Kirim -->
                  <div class="flex flex-col border-b pb-5">
                    <label class="font-semibold text-gray-700 mb-2">Estimasi Ongkos Kirim</label>
                    <select class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500">
                      <option value="standard">Standard - 3-5 Hari (Rp 20,000)</option>
                      <option value="express">Express - 1-2 Hari (Rp 50,000)</option>
                      <option value="same_day">Same Day (Rp 100,000)</option>
                    </select>
                  </div>
      
                  <!-- Tombol Konfirmasi Pesanan -->
                  <button type="button" onclick="alert('Pesanan Anda berhasil dikonfirmasi!')" class="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-semibold text-lg mt-6">Konfirmasi Pesanan</button>
                </form>
              </div>
            </div>
          </section>`;
      } else {
        content.innerHTML = `<p class="text-center text-gray-500">Halaman "${page}" belum tersedia.</p>`;
      }
    }

    loadProducts().then(() => navigate('home'));