import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js'
import {
    getFirestore,
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    deleteDoc,
    updateDoc,
    query,
    orderBy
} from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js'

// Konfigurasi Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDGYnq4VKq-YGu4RbfoI_ZHez9fishYjZo",
    authDomain: "insan-cemerlang-afd2f.firebaseapp.com",
    projectId: "insan-cemerlang-afd2f",
    storageBucket: "insan-cemerlang-afd2f.appspot.com",
    messagingSenderId: "686649580589",
    appId: "1:686649580589:web:61374bbbd68adb604eaca4",
    measurementId: "G-LNZTQBCE26"
};

// Inisialisasi Firebase
const aplikasi = initializeApp(firebaseConfig)
const basisdata = getFirestore(aplikasi)

// Data aplikasi
let products = [];
let cart = [];
let currentProduct = null;
let customerData = null;

// Elemen DOM
const screens = document.querySelectorAll('.screen');
const loadingScreen = document.getElementById('loading-screen');
const mainPage = document.getElementById('main-page');
const productDetail = document.getElementById('product-detail');
const cartPage = document.getElementById('cart-page');
const customerPage = document.getElementById('customer-page');
const receiptPage = document.getElementById('receipt-page');
const adminPage = document.getElementById('admin-page');

// Fungsi untuk menampilkan notifikasi
function showNotification(type, title, message, duration = 3000) {
    // Hapus notifikasi sebelumnya jika ada
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Buat elemen notifikasi
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Tentukan ikon berdasarkan jenis notifikasi
    let icon = 'fas fa-info-circle';
    if (type === 'success') {
        icon = 'fas fa-check-circle';
    } else if (type === 'error') {
        icon = 'fas fa-exclamation-circle';
    } else if (type === 'warning') {
        icon = 'fas fa-exclamation-triangle';
    }
    
    notification.innerHTML = `
        <i class="${icon}"></i>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Tambahkan ke body
    document.body.appendChild(notification);
    
    // Tampilkan notifikasi dengan animasi
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Event listener untuk tombol close
    notification.querySelector('.notification-close').addEventListener('click', () => {
        hideNotification(notification);
    });
    
    // Sembunyikan otomatis setelah duration
    if (duration > 0) {
        setTimeout(() => {
            hideNotification(notification);
        }, duration);
    }
    
    return notification;
}

// Fungsi untuk menyembunyikan notifikasi
function hideNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

// Navigasi
document.getElementById('cart-icon').addEventListener('click', () => showScreen(cartPage));
document.getElementById('cart-icon-detail').addEventListener('click', () => showScreen(cartPage));
document.getElementById('admin-icon').addEventListener('click', () => showScreen(adminPage));
document.getElementById('back-from-detail').addEventListener('click', () => showScreen(mainPage));
document.getElementById('back-from-cart').addEventListener('click', () => showScreen(mainPage));
document.getElementById('back-from-customer').addEventListener('click', () => showScreen(cartPage));
document.getElementById('back-from-admin').addEventListener('click', () => showScreen(mainPage));

// Event listener untuk tombol "Kembali ke Beranda"
document.getElementById('back-to-home').addEventListener('click', () => {
    cart = [];
    updateCart();
    document.getElementById('customer-form').reset();
    showScreen(mainPage);
});

// Fungsi untuk menampilkan screen tertentu
function showScreen(screen) {
    screens.forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
    
    if (screen === mainPage) {
        loadProducts();
    } else if (screen === cartPage) {
        updateCart();
    } else if (screen === adminPage) {
        loadAdminProducts();
    }
}

// Simulasi loading screen
setTimeout(() => {
    showScreen(mainPage);
    loadProducts();
}, 2000);

// 🔹 Ambil daftar produk
export async function ambilDaftarProduk() {
    try {
        const refDokumen = collection(basisdata, "products");
        const kueri = query(refDokumen, orderBy("name"));
        const cuplikanKueri = await getDocs(kueri);
        
        const hasilKueri = [];
        
        cuplikanKueri.forEach((dokumen) => {
            const data = dokumen.data();
            hasilKueri.push({
                id: dokumen.id,
                name: data.name,
                price: data.price,
                description: data.description,
                stock: data.stock
            });
        });
        
        return hasilKueri;
    } catch (error) {
        console.error("Gagal mengambil daftar produk:", error);
        throw error;
    }
}

// 🔹 Tambah produk
export async function tambahProduk(name, price, description, stock) {
    try {
        await addDoc(collection(basisdata, "products"), {
            name: name,
            price: price,
            description: description,
            stock: stock
        });
        console.log('Berhasil menambahkan produk');
    } catch (error) {
        console.log('Gagal menambahkan produk: ' + error);
        throw error;
    }
}

// 🔹 Hapus produk
export async function hapusProduk(id) {
    try {
        await deleteDoc(doc(basisdata, "products", id));
        console.log('Berhasil menghapus produk');
    } catch (error) {
        console.log('Gagal menghapus produk: ' + error);
        throw error;
    }
}

// 🔹 Ubah produk
export async function ubahProduk(id, nameBaru, priceBaru, descriptionBaru, stockBaru) {
    try {
        await updateDoc(doc(basisdata, "products", id), {
            name: nameBaru,
            price: priceBaru,
            description: descriptionBaru,
            stock: stockBaru
        });
        console.log('Berhasil mengubah produk');
    } catch (error) {
        console.log('Gagal mengubah produk: ' + error);
        throw error;
    }
}

// 🔹 Ambil detail produk berdasarkan ID
export async function ambilProduk(id) {
    try {
        const refDokumen = doc(basisdata, "products", id);
        const snapshotDokumen = await getDoc(refDokumen);
        return snapshotDokumen.data();
    } catch (error) {
        console.log('Gagal mengambil produk: ' + error);
        throw error;
    }
}

// Memuat produk dari Firestore
async function loadProducts() {
    const productsList = document.getElementById('products-list');
    productsList.innerHTML = '<p>Memuat produk...</p>';
    
    try {
        products = await ambilDaftarProduk();
        productsList.innerHTML = '';
        
        if (products.length === 0) {
            productsList.innerHTML = '<p>Tidak ada produk tersedia.</p>';
            return;
        }
        
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <div class="product-image">
                    <i class="fas fa-egg"></i>
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="product-price">${formatPrice(product.price)}</div>
                </div>
            `;
            
            productCard.addEventListener('click', () => {
                currentProduct = product;
                showProductDetail();
            });
            
            productsList.appendChild(productCard);
        });
    } catch (error) {
        console.error("Error loading products: ", error);
        productsList.innerHTML = '<p>Terjadi kesalahan saat memuat produk.</p>';
    }
}

// Menampilkan detail produk
function showProductDetail() {
    const productDetailContent = document.getElementById('product-detail-content');
    
    productDetailContent.innerHTML = `
        <div class="detail-image">
            <i class="fas fa-egg"></i>
        </div>
        <div class="detail-info">
            <h2>${currentProduct.name}</h2>
            <div class="detail-price">${formatPrice(currentProduct.price)}</div>
            <p class="detail-description">${currentProduct.description}</p>
            <div class="detail-stock">Stok tersedia: ${currentProduct.stock} kg</div>
            <div class="detail-actions">
                <button class="btn-secondary" id="add-to-cart">
                    <i class="fas fa-shopping-cart"></i> Masukkan ke Keranjang
                </button>
                <button class="btn-primary" id="buy-now">
                    <i class="fas fa-bolt"></i> Beli Sekarang
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('add-to-cart').addEventListener('click', () => {
        addToCart(currentProduct);
    });
    
    document.getElementById('buy-now').addEventListener('click', () => {
        addToCart(currentProduct);
        showScreen(customerPage);
    });
    
    showScreen(productDetail);
}

// Format harga
function formatPrice(price) {
    return `Rp ${price.toLocaleString('id-ID')} per kg`;
}

// Menambahkan produk ke keranjang
function addToCart(product) {
    // Cek stok tersedia
    if (product.stock <= 0) {
        showNotification('error', 'Stok Habis', 'Maaf, stok produk ini habis!');
        return;
    }
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        // Cek apakah melebihi stok
        if (existingItem.quantity >= product.stock) {
            showNotification('warning', 'Stok Terbatas', `Maaf, stok hanya tersedia ${product.stock} kg!`);
            return;
        }
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            stock: product.stock
        });
    }
    
    updateCart();
    
    // Tampilkan notifikasi sukses
    showNotification(
        'success',
        'Berhasil Ditambahkan',
        `${product.name} telah ditambahkan ke keranjang`
    );
}

// Memperbarui tampilan keranjang
function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const totalPrice = document.getElementById('total-price');
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Keranjang belanja kosong.</p>';
        totalPrice.textContent = 'Rp 0';
        document.getElementById('checkout-btn').disabled = true;
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-image">
                <i class="fas fa-egg"></i>
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${formatPrice(item.price)}</div>
                <div class="cart-item-stock">Stok: ${item.stock} kg</div>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-controls">
                    <button class="quantity-btn" data-id="${item.id}" data-action="decrease">-</button>
                    <span class="quantity">${item.quantity} kg</span>
                    <button class="quantity-btn" data-id="${item.id}" data-action="increase">+</button>
                </div>
                <i class="fas fa-trash cart-item-remove" data-id="${item.id}"></i>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    totalPrice.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    document.getElementById('checkout-btn').disabled = false;
    
    // Event listener untuk menghapus item dari keranjang
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-id');
            removeFromCart(productId);
        });
    });
    
    // Event listener untuk mengubah quantity
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-id');
            const action = e.target.getAttribute('data-action');
            updateQuantity(productId, action);
        });
    });
}

// Mengupdate quantity produk di keranjang
function updateQuantity(productId, action) {
    const item = cart.find(item => item.id === productId);
    const product = products.find(p => p.id === productId);
    
    if (!item || !product) return;
    
    if (action === 'increase') {
        if (item.quantity >= product.stock) {
            showNotification('warning', 'Stok Terbatas', `Maaf, stok hanya tersedia ${product.stock} kg!`);
            return;
        }
        item.quantity += 1;
        
        // Notifikasi untuk peningkatan quantity
        showNotification(
            'success',
            'Jumlah Diperbarui',
            `${item.name} sekarang ${item.quantity} kg`
        );
    } else if (action === 'decrease') {
        if (item.quantity > 1) {
            item.quantity -= 1;
            
            // Notifikasi untuk penurunan quantity
            showNotification(
                'success',
                'Jumlah Diperbarui',
                `${item.name} sekarang ${item.quantity} kg`
            );
        } else {
            // Jika quantity 1 dan dikurangi, hapus dari keranjang
            removeFromCart(productId);
            return;
        }
    }
    
    updateCart();
}

// Menghapus produk dari keranjang
function removeFromCart(productId) {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini dari keranjang?')) {
        const removedItem = cart.find(item => item.id === productId);
        cart = cart.filter(item => item.id !== productId);
        updateCart();
        
        // Tampilkan notifikasi
        showNotification(
            'success',
            'Berhasil Dihapus',
            `${removedItem.name} telah dihapus dari keranjang`
        );
    }
}

// Checkout
document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        showNotification('error', 'Keranjang Kosong', 'Tambahkan produk terlebih dahulu!');
        return;
    }
    showScreen(customerPage);
});

// Form pelanggan
document.getElementById('customer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    customerData = {
        name: document.getElementById('customer-name').value,
        address: document.getElementById('customer-address').value,
        phone: document.getElementById('customer-phone').value,
        payment: document.querySelector('input[name="payment"]:checked').value,
        date: new Date().toLocaleString('id-ID')
    };
    
    generateReceipt();
    showScreen(receiptPage);
});

// Batalkan pembelian
document.getElementById('cancel-order').addEventListener('click', () => {
    if (confirm('Apakah Anda yakin ingin membatalkan pembelian?')) {
        cart = [];
        updateCart();
        document.getElementById('customer-form').reset();
        showScreen(mainPage);
    }
});

// Generate struk
function generateReceipt() {
    const receiptContent = document.getElementById('receipt-content');
    let total = 0;
    
    let itemsHtml = '';
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        itemsHtml += `
            <div class="receipt-item">
                <span>${item.name} (${item.quantity} kg)</span>
                <span>${formatPrice(itemTotal)}</span>
            </div>
        `;
    });
    
    receiptContent.innerHTML = `
        <div class="receipt-header">
            <h2>Toko Telur Segar</h2>
            <p>Struk Pembelian</p>
            <p>${customerData.date}</p>
        </div>
        <div class="receipt-items">
            ${itemsHtml}
        </div>
        <div class="receipt-total">
            <span>Total:</span>
            <span>${formatPrice(total)}</span>
        </div>
        <div class="receipt-customer">
            <p><strong>Nama:</strong> ${customerData.name}</p>
            <p><strong>Alamat:</strong> ${customerData.address}</p>
            <p><strong>Telepon:</strong> ${customerData.phone}</p>
            <p><strong>Metode Pembayaran:</strong> ${customerData.payment}</p>
        </div>
        <div class="receipt-footer">
            <p>Terima kasih atas pembelian Anda!</p>
        </div>
    `;
}

// Print struk
document.getElementById('print-receipt').addEventListener('click', () => {
    const receiptContent = document.getElementById('receipt-content').innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = receiptContent;
    window.print();
    document.body.innerHTML = originalContent;
    showScreen(receiptPage);
});

// Form admin - tambah produk
document.getElementById('add-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const productName = document.getElementById('product-name').value;
    const productPrice = parseInt(document.getElementById('product-price').value);
    const productDescription = document.getElementById('product-description').value;
    const productStock = parseInt(document.getElementById('product-stock').value);
    
    // Validasi input
    if (!productName || !productPrice || !productDescription || !productStock) {
        showNotification('error', 'Form Tidak Lengkap', 'Harap isi semua field!');
        return;
    }
    
    if (productPrice <= 0 || productStock <= 0) {
        showNotification('error', 'Nilai Tidak Valid', 'Harga dan stok harus lebih dari 0!');
        return;
    }
    
    try {
        await tambahProduk(productName, productPrice, productDescription, productStock);
        
        showNotification(
            'success',
            'Produk Berhasil Ditambahkan',
            `${productName} telah ditambahkan ke katalog`
        );
        
        document.getElementById('add-product-form').reset();
        
        // Perbarui tampilan di halaman admin
        loadAdminProducts();
        
        // Perbarui juga tampilan di halaman utama
        if (mainPage.classList.contains('active')) {
            loadProducts();
        }
    } catch (error) {
        console.error("Error adding product: ", error);
        showNotification('error', 'Kesalahan', 'Terjadi kesalahan saat menambahkan produk.');
    }
});

// Memuat produk untuk admin
async function loadAdminProducts() {
    const adminProductsList = document.getElementById('admin-products-list');
    adminProductsList.innerHTML = '<p>Memuat produk...</p>';
    
    try {
        const adminProducts = await ambilDaftarProduk();
        adminProductsList.innerHTML = '';
        
        if (adminProducts.length === 0) {
            adminProductsList.innerHTML = '<p>Tidak ada produk. Silakan tambahkan produk baru.</p>';
            return;
        }
        
        adminProducts.forEach(product => {
            const productItem = document.createElement('div');
            productItem.className = 'admin-product-item';
            productItem.innerHTML = `
                <div class="admin-product-info">
                    <h4>${product.name}</h4>
                    <p>${product.description}</p>
                    <div class="admin-product-price">${formatPrice(product.price)}</div>
                </div>
                <div class="admin-product-details">
                    <div class="admin-product-stock">Stok: ${product.stock} kg</div>
                    <button class="btn-secondary delete-product" data-id="${product.id}">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                </div>
            `;
            
            adminProductsList.appendChild(productItem);
        });
        
        // Tambahkan event listener untuk tombol hapus
        document.querySelectorAll('.delete-product').forEach(button => {
            button.addEventListener('click', async (e) => {
                const productId = e.target.closest('.delete-product').getAttribute('data-id');
                await deleteProduct(productId);
            });
        });
    } catch (error) {
        console.error("Error loading products: ", error);
        adminProductsList.innerHTML = '<p>Terjadi kesalahan saat memuat produk.</p>';
    }
}

// Hapus produk dari Firestore
async function deleteProduct(productId) {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
        const productToDelete = products.find(p => p.id === productId);
        
        try {
            await hapusProduk(productId);
            
            showNotification(
                'success',
                'Produk Dihapus',
                `${productToDelete.name} telah dihapus dari katalog`
            );
            
            // Hapus dari array products lokal
            products = products.filter(product => product.id !== productId);
            
            // Perbarui tampilan di halaman admin
            loadAdminProducts();
            
            // Perbarui juga tampilan di halaman utama
            if (mainPage.classList.contains('active')) {
                loadProducts();
            }
        } catch (error) {
            console.error("Error deleting product: ", error);
            showNotification('error', 'Kesalahan', 'Terjadi kesalahan saat menghapus produk.');
        }
    }
}