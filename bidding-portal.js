
// Bidding Portal JavaScript functionality

// Global variables
let biddingProducts = [];
let filteredProducts = [];
let currentUser = null;
let currentProductId = null;

// Initialize the bidding portal
document.addEventListener('DOMContentLoaded', function() {
    console.log('🛒 Bidding Portal Loaded Successfully!');
    
    // Check if user is logged in
    checkLoginStatus();
    
    // Load user data
    loadUserData();
    
    // Load products
    loadBiddingProducts();
    
    // Set up bid form
    setupBidForm();
});

// Check if user is logged in
function checkLoginStatus() {
    const session = JSON.parse(localStorage.getItem('session') || 'null');
    if (!session || !session.isLoggedIn) {
        showNotification('Please login first', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
    
    // Load current user data
    currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!currentUser) {
        showNotification('User data not found', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        return;
    }
}

// Load and display user data
function loadUserData() {
    if (!currentUser) return;
    
    // Update header user info
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    
    if (userAvatar) userAvatar.textContent = currentUser.fullName?.charAt(0).toUpperCase() || currentUser.name?.charAt(0).toUpperCase() || 'U';
    if (userName) userName.textContent = currentUser.fullName || currentUser.name || 'User';
    if (userEmail) userEmail.textContent = currentUser.email || 'user@example.com';
}

// Helper: safe lowercase
function safeLower(v) {
    return (v && typeof v === 'string') ? v.toLowerCase() : '';
}

// small helper to escape user-provided strings
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Format currency consistently
function fmtCurrency(amount) {
    const num = Number(amount) || 0;
    try {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
    } catch (e) {
        return '$' + num.toFixed(2);
    }
}

// Load products for bidding
async function loadBiddingProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const noProducts = document.getElementById('noProducts');
    
    if (loadingSpinner) loadingSpinner.style.display = 'flex';
    if (noProducts) noProducts.style.display = 'none';
    if (productsGrid) productsGrid.innerHTML = '';
    
    try {
        console.log('🔄 Loading bidding products...');
        
        // Ensure currentUser is present (may be null)
        if (!currentUser) {
            currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        }
        const token = currentUser?.token;

        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch('http://localhost:5000/api/products/active', {
            method: 'GET',
            headers
        });

        if (!response.ok) {
            const errText = await response.text().catch(() => '');
            console.error('API responded with non-OK status', response.status, errText);
            showNotification('Failed to load products (server error)', 'error');
            if (noProducts) noProducts.style.display = 'block';
            return;
        }

        const result = await response.json().catch(() => ({}));
        const products = (result?.data?.products) || [];

        console.log('📦 Products received:', products.length);

        // Filter out products created by current user (if user id available)
        const userId = currentUser?.id || currentUser?._id || null;
        if (userId) {
            biddingProducts = products.filter(p => {
                const sellerId = p?.seller?._id || p?.seller || null;
                // compare as strings
                return !sellerId || sellerId.toString() !== userId.toString();
            });
        } else {
            biddingProducts = products;
        }

        filteredProducts = Array.isArray(biddingProducts) ? [...biddingProducts] : [];
        console.log(`✅ Loaded ${filteredProducts.length} products for bidding`);
        displayBiddingProducts();
    } catch (error) {
        console.error('💥 Error loading bidding products:', error);
        showNotification('Error loading products: ' + (error.message || error), 'error');
        if (noProducts) noProducts.style.display = 'block';
    } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Display bidding products
function displayBiddingProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const noProducts = document.getElementById('noProducts');
    
    if (!productsGrid) return;
    
    if (!filteredProducts || filteredProducts.length === 0) {
        productsGrid.innerHTML = '';
        if (noProducts) noProducts.style.display = 'block';
        return;
    }
    
    if (noProducts) noProducts.style.display = 'none';
    
    productsGrid.innerHTML = filteredProducts.map(product => createProductCard(product)).join('');
    console.log(`🎨 Displayed ${filteredProducts.length} products`);
}

// Create product card HTML
function createProductCard(product) {
    const endTime = product?.auctionEndTime || product?.auctionEnd || null;
    const timeRemaining = getTimeRemaining(endTime);
    const isEnded = endTime ? (new Date(endTime) <= new Date()) : false;
    const currentBid = (product?.currentBid != null) ? Number(product.currentBid) : Number(product?.startingBid || 0);
    const startingBid = Number(product?.startingBid || 0);

    const safeName = escapeHtml(product?.name || 'Untitled');
    const safeDesc = escapeHtml(product?.description || '');
    const safeCategory = escapeHtml(product?.category || 'Other');
    const safeCondition = escapeHtml(product?.condition || '');

    const imageUrl = (product?.images && product.images.length > 0 && product.images[0]?.url) ? product.images[0].url : null;
    const imgHtml = imageUrl
        ? `<img src="${escapeHtml(imageUrl)}" alt="${safeName}" style="width:100%;height:200px;object-fit:cover;border-radius:8px 8px 0 0;">`
        : `<div style="width:100%;height:200px;display:flex;align-items:center;justify-content:center;background:#f3f4f6;border-radius:8px 8px 0 0;">📦</div>`;

    const sellerName = product?.seller?.fullName || product?.seller?.name || 'Unknown Seller';
    const sellerInitial = sellerName ? escapeHtml(sellerName.charAt(0).toUpperCase()) : 'S';

    return `
        <div class="product-card" onclick="openBidModal('${product._id || product.id}')">
            <div class="product-image">${imgHtml}</div>
            <div class="product-info" style="padding:1rem;">
                <h4 style="margin:0 0 8px 0;">${safeName}</h4>
                <p class="product-description" style="margin:0 0 12px 0;color:#6c757d;">${safeDesc}</p>
                <div class="product-meta" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                    <span class="product-category">${safeCategory}</span>
                    <span class="product-condition">${safeCondition}</span>
                </div>
                <div class="bidding-info" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <div>
                        <div class="current-bid" style="font-weight:700;">${fmtCurrency(currentBid)}</div>
                        <div class="starting-bid" style="font-size:0.85rem;color:#6b7280;">Starting: ${fmtCurrency(startingBid)}</div>
                    </div>
                    <div class="time-remaining" style="margin-left:auto;color:${isEnded ? '#6c757d' : '#dc3545'}">${isEnded ? 'Ended' : timeRemaining}</div>
                </div>
                <div class="seller-info" style="display:flex;align-items:center;gap:8px;margin-top:12px;">
                    <div class="seller-avatar" style="width:36px;height:36px;border-radius:50%;background:#f3f4f6;display:flex;align-items:center;justify-content:center;font-weight:600;">${sellerInitial}</div>
                    <span style="font-size:0.95rem;color:#374151;">Sold by ${escapeHtml(sellerName)}</span>
                </div>
            </div>
        </div>
    `;
}

// Get time remaining
function getTimeRemaining(endTime) {
    if (!endTime) return 'N/A';
    const now = new Date();
    const end = new Date(endTime);
    if (isNaN(end.getTime())) return 'N/A';
    const diff = end - now;
    if (diff <= 0) return 'Auction Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

// Search products
function searchProducts() {
    const rawSearch = document.getElementById('productSearch')?.value || '';
    const searchTerm = safeLower(rawSearch);
    console.log('🔍 Searching for:', searchTerm);
    
    filteredProducts = biddingProducts.filter(product => {
        return safeLower(product?.name).includes(searchTerm) ||
               safeLower(product?.description).includes(searchTerm) ||
               safeLower(product?.category).includes(searchTerm);
    });
    
    console.log(`🔍 Found ${filteredProducts.length} products matching search`);
    displayBiddingProducts();
}

// Filter products by category
function filterProducts() {
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const rawSearch = document.getElementById('productSearch')?.value || '';
    const searchTerm = safeLower(rawSearch);
    
    console.log('🏷️ Filtering by category:', categoryFilter);
    
    filteredProducts = biddingProducts.filter(product => {
        const matchesCategory = !categoryFilter || safeLower(product?.category) === safeLower(categoryFilter);
        const matchesSearch = !searchTerm || 
            safeLower(product?.name).includes(searchTerm) ||
            safeLower(product?.description).includes(searchTerm) ||
            safeLower(product?.category).includes(searchTerm);
        return matchesCategory && matchesSearch;
    });
    
    console.log(`🏷️ Found ${filteredProducts.length} products after filtering`);
    displayBiddingProducts();
}

// Sort products
function sortProducts() {
    const sortFilter = document.getElementById('sortFilter')?.value;
    console.log('📊 Sorting by:', sortFilter);
    
    filteredProducts.sort((a, b) => {
        switch (sortFilter) {
            case 'newest':
                return new Date(b.createdAt || b.created) - new Date(a.createdAt || a.created);
            case 'oldest':
                return new Date(a.createdAt || a.created) - new Date(b.createdAt || b.created);
            case 'price-low':
                return (a.currentBid || a.startingBid || 0) - (b.currentBid || b.startingBid || 0);
            case 'price-high':
                return (b.currentBid || b.startingBid || 0) - (a.currentBid || a.startingBid || 0);
            case 'ending-soon':
                return new Date(a.auctionEndTime || a.auctionEnd) - new Date(b.auctionEndTime || b.auctionEnd);
            default:
                return 0;
        }
    });
    
    displayBiddingProducts();
}

// Open bid modal
function openBidModal(productId) {
    const product = filteredProducts.find(p => (p._id || p.id) === productId);
    if (!product) {
        showNotification('Product not found', 'error');
        return;
    }
    
    currentProductId = productId;
    
    // Check if auction has ended
    if (product?.auctionEndTime && new Date(product.auctionEndTime) <= new Date()) {
        showNotification('This auction has ended', 'error');
        return;
    }
    
    const modal = document.getElementById('bidModal');
    const productInfo = document.getElementById('modalProductInfo');
    const bidAmountInput = document.getElementById('bidAmount');
    
    const currBid = (product?.currentBid != null) ? Number(product.currentBid) : Number(product?.startingBid || 0);
    const minBid = Math.max(currBid + 1, Number(product?.startingBid || 0) + 1);

    // Populate product info
    if (productInfo) {
        productInfo.innerHTML = `
            <h4>${escapeHtml(product?.name || 'Untitled')}</h4>
            <p><strong>Current Bid:</strong> ${fmtCurrency(currBid)}</p>
            <p><strong>Starting Bid:</strong> ${fmtCurrency(Number(product?.startingBid || 0))}</p>
            <p><strong>Time Remaining:</strong> ${getTimeRemaining(product?.auctionEndTime)}</p>
            <p><strong>Seller:</strong> ${escapeHtml(product?.seller?.fullName || product?.seller?.name || 'Unknown')}</p>
        `;
    }

    // Set minimum bid amount
    if (bidAmountInput) {
        bidAmountInput.min = minBid;
        bidAmountInput.value = minBid;
        bidAmountInput.placeholder = `Minimum bid: ${fmtCurrency(minBid)}`;
    }
    
    // Show modal
    if (modal) modal.style.display = 'flex';
    console.log('🎯 Opened bid modal for product:', product?.name);
}

// Close bid modal
function closeBidModal() {
    const modal = document.getElementById('bidModal');
    if (modal) modal.style.display = 'none';
    currentProductId = null;
    console.log('❌ Closed bid modal');
}

// Setup bid form
function setupBidForm() {
    const bidForm = document.getElementById('bidForm');
    if (bidForm) {
        bidForm.addEventListener('submit', handleBidSubmission);
    }
}

// Handle bid submission
async function handleBidSubmission(event) {
    event.preventDefault();
    
    if (!currentProductId) {
        showNotification('No product selected', 'error');
        return;
    }
    
    const bidAmountRaw = document.getElementById('bidAmount')?.value;
    const bidAmount = parseFloat(bidAmountRaw);
    const product = filteredProducts.find(p => (p._id || p.id) === currentProductId);
    
    if (!product) {
        showNotification('Product not found', 'error');
        return;
    }
    
    const currentBid = (product?.currentBid != null) ? Number(product.currentBid) : Number(product?.startingBid || 0);
    if (isNaN(bidAmount) || bidAmount <= currentBid) {
        showNotification('Bid must be higher than current bid', 'error');
        return;
    }
    
    if (!currentUser?.token) {
        showNotification('You must be logged in to bid', 'error');
        return;
    }
    
    try {
        console.log('💰 Placing bid:', bidAmount, 'for product:', product.name);
        
        const response = await fetch(`http://localhost:5000/api/products/${currentProductId}/bid`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentUser.token}`
            },
            body: JSON.stringify({ amount: bidAmount })
        });
        
        const result = await response.json().catch(() => ({}));
        console.log('📡 Bid response:', result);
        
        if (response.ok && result.status === 'success') {
            showNotification('Bid placed successfully!', 'success');
            closeBidModal();
            await loadBiddingProducts(); // Refresh the products
        } else {
            const msg = result.message || ('Failed to place bid (status ' + response.status + ')');
            showNotification(msg, 'error');
        }
    } catch (error) {
        console.error('💥 Error placing bid:', error);
        showNotification('Error placing bid: ' + (error.message || error), 'error');
    }
}

// Go back to dashboard
function goBack() {
    window.location.href = 'dashboard.html';
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    `;
    
    const colors = {
        success: '#10b981',
        error: '#e74c3c',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    
    notification.style.background = colors[type] || colors.info;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <span>${getIcon(type)}</span>
            <span>${escapeHtml(String(message))}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getIcon(type) {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    return icons[type] || icons.info;
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
