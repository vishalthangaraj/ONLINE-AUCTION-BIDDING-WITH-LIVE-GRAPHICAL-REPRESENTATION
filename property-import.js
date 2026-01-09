// Property Import JavaScript functionality

// Global variables
let map;
let marker;
let propertyImages = [];
let currentLocation = null;

// DOM Elements
const propertyForm = document.getElementById('propertyForm');
const imageInput = document.getElementById('propertyImages');
const imagePreview = document.getElementById('imagePreview');
const submitBtn = document.querySelector('.submit-btn');
const previewBtn = document.querySelector('.preview-btn');
const saveDraftBtn = document.querySelector('.save-draft-btn');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    setupEventListeners();
    setMinimumDates();
    loadDraftData();
});

// Initialize Leaflet map
function initializeMap() {
    // Default center (Coimbatore, India)
    const defaultCenter = [11.0168, 76.9558];
    
    map = L.map('map').setView(defaultCenter, 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Add click event to map
    map.on('click', function(e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        
        updateCoordinates(lat, lng);
        addMarker(lat, lng);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Form submission
    propertyForm.addEventListener('submit', handleFormSubmit);
    
    // Image upload
    imageInput.addEventListener('change', handleImageUpload);
    
    // Real-time validation
    setupRealTimeValidation();
    
    // Auto-save draft
    setupAutoSave();
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        showNotification('Please fill in all required fields correctly', 'error');
        return;
    }
    
    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Property...';
    
    try {
        const formData = new FormData(propertyForm);
        const propertyData = Object.fromEntries(formData.entries());
        
        // Add GPS coordinates if available
        if (currentLocation) {
            propertyData.latitude = currentLocation.lat;
            propertyData.longitude = currentLocation.lng;
        }
        
        // Add image data
        propertyData.images = propertyImages;
        
        // Get authentication token from localStorage
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        if (!currentUser || !currentUser.token) {
            showNotification('Please login first', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }

        const response = await fetch('http://localhost:5000/api/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentUser.token}`
            },
            body: JSON.stringify(propertyData)
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            showNotification('Property created successfully!', 'success');
            
            // Clear draft data
            localStorage.removeItem('propertyDraft');
            
            // Reset form
            propertyForm.reset();
            imagePreview.innerHTML = '';
            propertyImages = [];
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        } else {
            showNotification('Error: ' + result.message, 'error');
        }
    } catch (error) {
        showNotification('Network error: ' + error.message, 'error');
    } finally {
        // Remove loading state
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Property Listing';
    }
}

// Handle image upload with GPS extraction
function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    propertyImages = [...propertyImages, ...files];
    displayImagePreviews(files);
    extractGPSFromImages(files);
}

// Display image previews
function displayImagePreviews(files) {
    files.forEach((file, index) => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const previewDiv = document.createElement('div');
                previewDiv.className = 'preview-image';
                previewDiv.innerHTML = `
                    <img src="${e.target.result}" alt="Property image ${propertyImages.length}">
                    <button class="remove-image" onclick="removeImage(${propertyImages.length - 1})">×</button>
                `;
                imagePreview.appendChild(previewDiv);
            };
            reader.readAsDataURL(file);
        }
    });
}

// Extract GPS coordinates from images
function extractGPSFromImages(files) {
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            EXIF.getData(file, function() {
                const lat = EXIF.getTag(this, "GPSLatitude");
                const latRef = EXIF.getTag(this, "GPSLatitudeRef");
                const lng = EXIF.getTag(this, "GPSLongitude");
                const lngRef = EXIF.getTag(this, "GPSLongitudeRef");
                
                if (lat && lng) {
                    const latitude = convertDMSToDD(lat, latRef);
                    const longitude = convertDMSToDD(lng, lngRef);
                    
                    if (latitude && longitude) {
                        updateCoordinates(latitude, longitude);
                        addMarker(latitude, longitude);
                        showNotification('GPS coordinates extracted from image!', 'success');
                    }
                }
            });
        }
    });
}

// Convert DMS to Decimal Degrees
function convertDMSToDD(dms, ref) {
    if (!dms) return null;
    
    let dd = dms[0] + dms[1]/60 + dms[2]/(60*60);
    if (ref === "S" || ref === "W") {
        dd = dd * -1;
    }
    return dd;
}

// Update coordinate inputs
function updateCoordinates(lat, lng) {
    document.getElementById('latitude').value = lat.toFixed(6);
    document.getElementById('longitude').value = lng.toFixed(6);
    currentLocation = { lat, lng };
}

// Add marker to map
function addMarker(lat, lng) {
    if (marker) {
        map.removeLayer(marker);
    }
    
    marker = L.marker([lat, lng]).addTo(map);
    map.setView([lat, lng], 15);
}

// Get current location
function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                
                updateCoordinates(lat, lng);
                addMarker(lat, lng);
                showNotification('Current location set!', 'success');
            },
            function(error) {
                showNotification('Unable to get current location: ' + error.message, 'error');
            }
        );
    } else {
        showNotification('Geolocation is not supported by this browser', 'error');
    }
}

// Remove image
function removeImage(index) {
    propertyImages.splice(index, 1);
    const previewImages = imagePreview.querySelectorAll('.preview-image');
    if (previewImages[index]) {
        previewImages[index].remove();
    }
}

// Form validation
function validateForm() {
    const requiredFields = [
        'propertyTitle', 'propertyDescription', 'propertyType',
        'address', 'city', 'state', 'zipCode',
        'ownerName', 'ownerContact', 'ownerEmail',
        'startingBid', 'minIncrement', 'auctionStartTime', 'auctionEndTime'
    ];
    
    let isValid = true;
    
    requiredFields.forEach(fieldName => {
        const field = document.getElementById(fieldName);
        if (!field.value.trim()) {
            showFieldError(field, 'This field is required');
            isValid = false;
        } else {
            clearFieldError(field);
        }
    });
    
    // Validate email
    const emailField = document.getElementById('ownerEmail');
    if (emailField.value && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate auction times
    const startTime = new Date(document.getElementById('auctionStartTime').value);
    const endTime = new Date(document.getElementById('auctionEndTime').value);
    const now = new Date();
    
    if (startTime <= now) {
        showFieldError(document.getElementById('auctionStartTime'), 'Auction start time must be in the future');
        isValid = false;
    }
    
    if (endTime <= startTime) {
        showFieldError(document.getElementById('auctionEndTime'), 'Auction end time must be after start time');
        isValid = false;
    }
    
    // Validate numeric values
    const startingBid = parseFloat(document.getElementById('startingBid').value);
    const minIncrement = parseFloat(document.getElementById('minIncrement').value);
    
    if (startingBid <= 0) {
        showFieldError(document.getElementById('startingBid'), 'Starting bid must be greater than 0');
        isValid = false;
    }
    
    if (minIncrement <= 0) {
        showFieldError(document.getElementById('minIncrement'), 'Minimum increment must be greater than 0');
        isValid = false;
    }
    
    return isValid;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show field error
function showFieldError(field, message) {
    field.style.borderColor = '#e74c3c';
    field.style.backgroundColor = '#fdf2f2';
    
    // Remove existing error message
    const existingError = field.parentElement.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    field.parentElement.appendChild(errorDiv);
}

// Clear field error
function clearFieldError(field) {
    field.style.borderColor = '#e1e5e9';
    field.style.backgroundColor = '#ffffff';
    
    const existingError = field.parentElement.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

// Setup real-time validation
function setupRealTimeValidation() {
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', function() {
            clearFieldError(this);
        });
        
        field.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                showFieldError(this, 'This field is required');
            }
        });
    });
}

// Set minimum dates
function setMinimumDates() {
    const now = new Date();
    const startTimeInput = document.getElementById('auctionStartTime');
    const endTimeInput = document.getElementById('auctionEndTime');
    
    // Set minimum start time to 1 hour from now
    const minStartTime = new Date(now.getTime() + 60 * 60 * 1000);
    startTimeInput.min = minStartTime.toISOString().slice(0, 16);
    
    // Set minimum end time to 2 hours from now
    const minEndTime = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    endTimeInput.min = minEndTime.toISOString().slice(0, 16);
}

// Preview property
function previewProperty() {
    if (!validateForm()) {
        showNotification('Please fill in all required fields to preview', 'error');
        return;
    }
    
    const formData = new FormData(propertyForm);
    const propertyData = Object.fromEntries(formData.entries());
    
    // Create preview content
    const previewContent = document.getElementById('previewContent');
    previewContent.innerHTML = createPreviewHTML(propertyData);
    
    // Show modal
    document.getElementById('propertyPreviewModal').style.display = 'flex';
}

// Create preview HTML
function createPreviewHTML(propertyData) {
    const images = propertyImages.length > 0 ? 
        propertyImages.map((file, index) => {
            const reader = new FileReader();
            return new Promise(resolve => {
                reader.onload = e => resolve(`<img src="${e.target.result}" alt="Property image ${index + 1}">`);
                reader.readAsDataURL(file);
            });
        }).join('') : 
        '<div class="no-image">No images uploaded</div>';
    
    return `
        <div class="preview-property">
            <div class="preview-images">
                ${images}
            </div>
            <div class="preview-info">
                <h3>${propertyData.propertyTitle}</h3>
                <div class="price">Starting Bid: $${parseFloat(propertyData.startingBid).toFixed(2)}</div>
                <div class="description">${propertyData.propertyDescription}</div>
            </div>
            <div class="preview-details">
                <div class="preview-detail">
                    <strong>Property Type:</strong>
                    <span>${propertyData.propertyType}</span>
                </div>
                <div class="preview-detail">
                    <strong>Location:</strong>
                    <span>${propertyData.address}, ${propertyData.city}, ${propertyData.state} ${propertyData.zipCode}</span>
                </div>
                <div class="preview-detail">
                    <strong>Owner:</strong>
                    <span>${propertyData.ownerName}</span>
                </div>
                <div class="preview-detail">
                    <strong>Contact:</strong>
                    <span>${propertyData.ownerEmail} | ${propertyData.ownerContact}</span>
                </div>
                <div class="preview-detail">
                    <strong>Auction Period:</strong>
                    <span>${new Date(propertyData.auctionStartTime).toLocaleString()} - ${new Date(propertyData.auctionEndTime).toLocaleString()}</span>
                </div>
            </div>
        </div>
    `;
}

// Close preview modal
function closePreview() {
    document.getElementById('propertyPreviewModal').style.display = 'none';
}

// Save draft
function saveDraft() {
    const formData = new FormData(propertyForm);
    const propertyData = Object.fromEntries(formData.entries());
    
    // Add images info
    propertyData.imageCount = propertyImages.length;
    
    localStorage.setItem('propertyDraft', JSON.stringify(propertyData));
    showNotification('Draft saved successfully!', 'success');
}

// Load draft data
function loadDraftData() {
    const draft = localStorage.getItem('propertyDraft');
    if (draft) {
        const propertyData = JSON.parse(draft);
        
        // Fill form fields
        Object.keys(propertyData).forEach(key => {
            const field = document.getElementById(key);
            if (field && key !== 'imageCount') {
                field.value = propertyData[key];
            }
        });
        
        showNotification('Draft data loaded', 'info');
    }
}

// Setup auto-save
function setupAutoSave() {
    let autoSaveTimeout;
    
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', function() {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                saveDraft();
            }, 5000); // Auto-save after 5 seconds of inactivity
        });
    });
}

// Go back to dashboard
function goBack() {
    if (confirm('Are you sure you want to leave? Any unsaved changes will be lost.')) {
        window.location.href = 'dashboard.html';
    }
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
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
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <span>${getIcon(type)}</span>
            <span>${message}</span>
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
    
    .submit-btn.loading {
        position: relative;
        color: transparent;
    }
    
    .submit-btn.loading::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 20px;
        height: 20px;
        margin: -10px 0 0 -10px;
        border: 2px solid transparent;
        border-top: 2px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    .preview-property {
        display: grid;
        gap: 20px;
    }
    
    .preview-images {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 10px;
    }
    
    .preview-images img {
        width: 100%;
        height: 120px;
        object-fit: cover;
        border-radius: 8px;
    }
    
    .preview-info h3 {
        color: #2c3e50;
        margin-bottom: 10px;
    }
    
    .preview-info .price {
        font-size: 1.2rem;
        font-weight: bold;
        color: #27ae60;
        margin-bottom: 10px;
    }
    
    .preview-details {
        display: grid;
        gap: 10px;
    }
    
    .preview-detail {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #f0f0f0;
    }
    
    .preview-detail strong {
        color: #2c3e50;
    }
    
    .no-image {
        text-align: center;
        color: #7f8c8d;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 8px;
    }
`;
document.head.appendChild(style);


