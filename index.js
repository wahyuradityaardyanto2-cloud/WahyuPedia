#!/usr/bin/env node
const inquirer = require('inquirer');
const chalk = require('chalk');
const figlet = require('figlet');
const fs = require('fs');

// Data produk
let products = [
  { id: 1, name: 'Laptop', price: 8000000, category: 'elektronik', stock: 10 },
  { id: 2, name: 'Smartphone', price: 5000000, category: 'elektronik', stock: 15 },
  { id: 3, name: 'Kemeja', price: 250000, category: 'pakaian', stock: 20 },
  { id: 4, name: 'Celana Jeans', price: 350000, category: 'pakaian', stock: 12 },
];

// Data pengguna
let user = {
  name: 'Wahyu Raditya Ardyanto',
  email: 'wahyuradityaardyanto2@gmail.com',
  address: 'Pekapuran, kp.setu golf Rt 4 Rw 8',
  cart: [],
  orders: []
};

// Format mata uang
function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
}

// Tampilan header
function showHeader() {
  console.log(
    chalk.green(
      figlet.textSync('Toko CLI', { horizontalLayout: 'full' })
    )
  );
}

// Menu utama
async function mainMenu() {
  showHeader();
  const { choice } = await inquirer.prompt({
    type: 'list',
    name: 'choice',
    message: 'Menu Utama',
    choices: [
      'Lihat Produk',
      'Keranjang Belanja',
      'Profil Saya',
      'Keluar'
    ]
  });

  switch (choice) {
    case 'Lihat Produk':
      await showProducts();
      break;
    case 'Keranjang Belanja':
      await showCart();
      break;
    case 'Profil Saya':
      await showProfile();
      break;
    default:
      process.exit();
  }
}

// Tampilkan produk
async function showProducts() {
  const { category } = await inquirer.prompt({
    type: 'list',
    name: 'category',
    message: 'Pilih Kategori',
    choices: ['Semua', 'elektronik', 'pakaian']
  });

  const filteredProducts = category === 'Semua' 
    ? products 
    : products.filter(p => p.category === category);

  console.log('\nDaftar Produk:');
  filteredProducts.forEach(p => {
    console.log(
      `${p.id}. ${p.name} - ${formatCurrency(p.price)} (Stok: ${p.stock})`
    );
  });

  const { productId } = await inquirer.prompt({
    type: 'number',
    name: 'productId',
    message: 'Masukkan ID produk untuk detail (0 untuk kembali):'
  });

  if (productId === 0) {
    await mainMenu();
    return;
  }

  const product = products.find(p => p.id === productId);
  if (product) {
    await showProductDetail(product);
  } else {
    console.log(chalk.red('Produk tidak ditemukan!'));
    await showProducts();
  }
}

// Detail produk
async function showProductDetail(product) {
  console.log('\nDetail Produk:');
  console.log(`Nama: ${product.name}`);
  console.log(`Harga: ${formatCurrency(product.price)}`);
  console.log(`Kategori: ${product.category}`);
  console.log(`Stok: ${product.stock}`);

  const { action } = await inquirer.prompt({
    type: 'list',
    name: 'action',
    message: 'Pilih aksi:',
    choices: [
      'Tambahkan ke Keranjang',
      'Kembali ke Daftar Produk',
      'Kembali ke Menu Utama'
    ]
  });

  if (action === 'Tambahkan ke Keranjang') {
    const { quantity } = await inquirer.prompt({
      type: 'number',
      name: 'quantity',
      message: `Masukkan jumlah (maks ${product.stock}):`,
      validate: input => {
        if (input <= 0) return 'Jumlah harus lebih dari 0';
        if (input > product.stock) return 'Jumlah melebihi stok';
        return true;
      }
    });

    // Tambahkan ke keranjang
    const existingItem = user.cart.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity
      });
    }

    console.log(chalk.green('Produk berhasil ditambahkan ke keranjang!'));
    await showProductDetail(product);
  } else if (action === 'Kembali ke Daftar Produk') {
    await showProducts();
  } else {
    await mainMenu();
  }
}

// Tampilkan keranjang
async function showCart() {
  if (user.cart.length === 0) {
    console.log(chalk.yellow('Keranjang belanja kosong!'));
    await mainMenu();
    return;
  }

  console.log('\nIsi Keranjang:');
  user.cart.forEach(item => {
    console.log(
      `${item.name} - ${formatCurrency(item.price)} x ${item.quantity} = ${formatCurrency(item.price * item.quantity)}`
    );
  });

  const total = user.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  console.log(chalk.bold(`\nTotal: ${formatCurrency(total)}`));

  const { action } = await inquirer.prompt({
    type: 'list',
    name: 'action',
    message: 'Pilih aksi:',
    choices: [
      'Checkout',
      'Hapus Item',
      'Kembali ke Menu Utama'
    ]
  });

  if (action === 'Checkout') {
    await checkout();
  } else if (action === 'Hapus Item') {
    await removeItemFromCart();
  } else {
    await mainMenu();
  }
}

// Hapus item dari keranjang
async function removeItemFromCart() {
  const { itemId } = await inquirer.prompt({
    type: 'list',
    name: 'itemId',
    message: 'Pilih item untuk dihapus:',
    choices: user.cart.map(item => ({
      name: `${item.name} (${item.quantity})`,
      value: item.id
    })).concat([{ name: 'Batal', value: 0 }])
  });

  if (itemId !== 0) {
    user.cart = user.cart.filter(item => item.id !== itemId);
    console.log(chalk.green('Item berhasil dihapus dari keranjang!'));
  }
  await showCart();
}

// Proses checkout
async function checkout() {
  const total = user.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  console.log('\nRingkasan Pesanan:');
  user.cart.forEach(item => {
    console.log(
      `${item.name} - ${formatCurrency(item.price)} x ${item.quantity}`
    );
  });
  console.log(chalk.bold(`Total: ${formatCurrency(total)}`));

  const { confirm } = await inquirer.prompt({
    type: 'confirm',
    name: 'confirm',
    message: 'Apakah Anda yakin ingin melakukan checkout?'
  });

  if (confirm) {
    // Simpan sebagai pesanan
    user.orders.push({
      id: user.orders.length + 1,
      date: new Date().toLocaleDateString(),
      items: [...user.cart],
      total: total,
      status: 'Diproses'
    });

    // Kurangi stok produk
    user.cart.forEach(cartItem => {
      const product = products.find(p => p.id === cartItem.id);
      if (product) {
        product.stock -= cartItem.quantity;
      }
    });

    // Kosongkan keranjang
    user.cart = [];

    console.log(chalk.green('\nPesanan berhasil dibuat!'));
    console.log('Terima kasih telah berbelanja.');
  }

  await mainMenu();
}

// Tampilkan profil
async function showProfile() {
  console.log('\nProfil Pengguna:');
  console.log(`Nama: ${user.name}`);
  console.log(`Email: ${user.email}`);
  console.log(`Alamat: ${user.address}`);

  console.log('\nRiwayat Pesanan:');
  if (user.orders.length === 0) {
    console.log(chalk.yellow('Belum ada riwayat pesanan.'));
  } else {
    user.orders.forEach(order => {
      console.log(`\nPesanan #${order.id} (${order.date})`);
      order.items.forEach(item => {
        console.log(`- ${item.name} x ${item.quantity}`);
      });
      console.log(`Total: ${formatCurrency(order.total)}`);
      console.log(`Status: ${order.status}`);
    });
  }

  await inquirer.prompt({
    type: 'list',
    name: 'action',
    message: 'Pilih aksi:',
    choices: ['Kembali ke Menu Utama']
  });

  await mainMenu();
}

// Jalankan aplikasi
mainMenu().catch(console.error);