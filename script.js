// Main JavaScript file for Image Tools website

// Load header and footer dynamically
document.addEventListener('DOMContentLoaded', function() {
    (async () => {
        try {
            await loadHeader();
        } catch (e) {
            console.error('Header load failed:', e);
        }
        try {
            await loadFooter();
        } catch (e) {
            console.error('Footer load failed:', e);
        }
        // Initialize features after header/footer are injected
        initializeSearch();
        initializeToolCards();
        initializeAds();
    })();
});

// Load header component
async function loadHeader() {
    const response = await fetch('header.html', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const headerHtml = await response.text();
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (headerPlaceholder) {
        headerPlaceholder.innerHTML = headerHtml;
    }
}

// Load footer component
async function loadFooter() {
    const response = await fetch('footer.html', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const footerHtml = await response.text();
    const footerPlaceholder = document.getElementById('footer-placeholder');
    if (footerPlaceholder) {
        footerPlaceholder.innerHTML = footerHtml;
    }
}

// Initialize/refresh Google AdSense ad units (works with dynamically inserted markup)
function initializeAds() {
    try {
        if (!window.adsbygoogle) return;
        const adSlots = document.querySelectorAll('ins.adsbygoogle');
        adSlots.forEach((slot) => {
            // Only push uninitialized slots
            if (!slot.getAttribute('data-adsbygoogle-status')) {
                try {
                    (window.adsbygoogle = window.adsbygoogle || []).push({});
                } catch (e) {
                    // Ignore individual slot errors to avoid breaking page
                    console.debug('Ad slot init error:', e);
                }
            }
        });
    } catch (e) {
        console.debug('Ads init error:', e);
    }
}

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const headerSearchInput = document.getElementById('headerSearchInput');
    const headerSearchBtn = document.getElementById('headerSearchBtn');
    
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
    
    // If header was injected after DOMContentLoaded, bind now (if present)
    if (headerSearchInput) {
        headerSearchInput.addEventListener('input', handleSearch);
        headerSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    if (headerSearchBtn) {
        headerSearchBtn.addEventListener('click', handleSearch);
    }
}

// Handle search functionality
function handleSearch() {
    const searchInput = document.getElementById('searchInput') || document.getElementById('headerSearchInput');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    const toolCards = document.querySelectorAll('.tool-card');
    
    toolCards.forEach(card => {
        const toolName = card.querySelector('.card-title').textContent.toLowerCase();
        const toolDescription = card.querySelector('.card-text').textContent.toLowerCase();
        const toolData = card.getAttribute('data-tool').toLowerCase();
        
        const isMatch = toolName.includes(searchTerm) || 
                       toolDescription.includes(searchTerm) || 
                       toolData.includes(searchTerm);
        
        if (isMatch || searchTerm === '') {
            card.style.display = 'block';
            card.parentElement.style.display = 'block';
        } else {
            card.style.display = 'none';
            card.parentElement.style.display = 'none';
        }
    });
    
    // Show/hide section titles based on visible tools
    updateSectionVisibility();
}

// Update section visibility based on search results
function updateSectionVisibility() {
    const sections = document.querySelectorAll('.section-title');
    
    sections.forEach(section => {
        const sectionContainer = section.closest('.row');
        const visibleTools = sectionContainer.querySelectorAll('.tool-card:not([style*="display: none"])');
        
        if (visibleTools.length === 0) {
            sectionContainer.style.display = 'none';
        } else {
            sectionContainer.style.display = 'block';
        }
    });
}

// Initialize tool cards with hover effects
function initializeToolCards() {
    const toolCards = document.querySelectorAll('.tool-card');
    
    toolCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.transition = 'transform 0.3s ease';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Utility function to format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Utility function to validate image file
function validateImageFile(file) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!allowedTypes.includes(file.type)) {
        throw new Error('Please select a valid image file (JPG, PNG, GIF, WebP, SVG, BMP, TIFF)');
    }
    
    if (file.size > maxSize) {
        throw new Error('File size must be less than 10MB');
    }
    
    return true;
}

// Utility function to show loading state
function showLoading(element) {
    const originalContent = element.innerHTML;
    element.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
    element.disabled = true;
    return originalContent;
}

// Utility function to hide loading state
function hideLoading(element, originalContent) {
    element.innerHTML = originalContent;
    element.disabled = false;
}

// Utility function to show alert
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const container = document.querySelector('.container');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// Utility function to download file
function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Utility function to create canvas from image
function createCanvasFromImage(image, width, height) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = width || image.naturalWidth;
    canvas.height = height || image.naturalHeight;
    
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
}

// Utility function to convert canvas to blob
function canvasToBlob(canvas, type = 'image/png', quality = 0.9) {
    return new Promise((resolve) => {
        canvas.toBlob(resolve, type, quality);
    });
}

// Smooth scrolling for anchor links
document.addEventListener('click', function(e) {
    const anchor = e.target.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('#')) {
        e.preventDefault();
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
});

// Initialize tooltips
document.addEventListener('DOMContentLoaded', function() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Initialize popovers
document.addEventListener('DOMContentLoaded', function() {
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(function (popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });
});
