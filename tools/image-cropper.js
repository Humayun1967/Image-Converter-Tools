// Image Cropper JavaScript

let selectedFile = null;
let originalImage = null;
let cropCanvas = null;
let cropCtx = null;
let currentCrop = {
    x: 0,
    y: 0,
    width: 400,
    height: 300
};

document.addEventListener('DOMContentLoaded', function() {
    initializeImageCropper();
});

function initializeImageCropper() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const removeFileBtn = document.getElementById('removeFile');
    const cropBtn = document.getElementById('cropBtn');
    const resetBtn = document.getElementById('resetBtn');

    // File input change event
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // Remove file button
    removeFileBtn.addEventListener('click', removeFile);

    // Crop button
    cropBtn.addEventListener('click', cropImage);

    // Reset button
    resetBtn.addEventListener('click', resetCrop);

    // Aspect ratio change
    document.querySelectorAll('input[name="aspectRatio"]').forEach(radio => {
        radio.addEventListener('change', handleAspectRatioChange);
    });

    // Custom aspect ratio inputs
    document.getElementById('customWidth').addEventListener('input', updateCustomAspectRatio);
    document.getElementById('customHeight').addEventListener('input', updateCustomAspectRatio);

    // Crop controls
    document.getElementById('cropWidth').addEventListener('input', updateCropSize);
    document.getElementById('cropHeight').addEventListener('input', updateCropSize);
    document.getElementById('cropX').addEventListener('input', updateCropPosition);
    document.getElementById('cropY').addEventListener('input', updateCropPosition);
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
}

function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
}

function handleDragLeave(event) {
    event.currentTarget.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        processFile(file);
    }
}

function processFile(file) {
    try {
        validateImageFile(file);
        selectedFile = file;
        displayFileInfo();
        loadImageForCropping();
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

function displayFileInfo() {
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    
    fileName.textContent = selectedFile.name;
    fileSize.textContent = formatFileSize(selectedFile.size);
    fileInfo.style.display = 'block';
}

function loadImageForCropping() {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const img = new Image();
        
        img.onload = function() {
            originalImage = img;
            setupCroppingInterface();
        };
        
        img.onerror = function() {
            showAlert('Failed to load image', 'danger');
        };
        
        img.src = e.target.result;
    };
    
    reader.onerror = function() {
        showAlert('Failed to read file', 'danger');
    };
    
    reader.readAsDataURL(selectedFile);
}

function setupCroppingInterface() {
    // Initialize canvas
    cropCanvas = document.getElementById('cropCanvas');
    cropCtx = cropCanvas.getContext('2d');
    
    // Set canvas size to fit image (max 800x600)
    const maxWidth = 800;
    const maxHeight = 600;
    const aspectRatio = originalImage.naturalWidth / originalImage.naturalHeight;
    
    let canvasWidth = originalImage.naturalWidth;
    let canvasHeight = originalImage.naturalHeight;
    
    if (canvasWidth > maxWidth) {
        canvasWidth = maxWidth;
        canvasHeight = maxWidth / aspectRatio;
    }
    
    if (canvasHeight > maxHeight) {
        canvasHeight = maxHeight;
        canvasWidth = maxHeight * aspectRatio;
    }
    
    cropCanvas.width = canvasWidth;
    cropCanvas.height = canvasHeight;
    
    // Draw original image
    cropCtx.drawImage(originalImage, 0, 0, canvasWidth, canvasHeight);
    
    // Initialize crop area
    currentCrop.width = Math.min(400, canvasWidth);
    currentCrop.height = Math.min(300, canvasHeight);
    currentCrop.x = 0;
    currentCrop.y = 0;
    
    // Update controls
    updateCropControls();
    drawCropOverlay();
    
    // Show cropping interface
    document.getElementById('croppingInterface').style.display = 'block';
}

function updateCropControls() {
    // Update sliders
    document.getElementById('cropWidth').max = cropCanvas.width;
    document.getElementById('cropHeight').max = cropCanvas.height;
    document.getElementById('cropX').max = cropCanvas.width - currentCrop.width;
    document.getElementById('cropY').max = cropCanvas.height - currentCrop.height;
    
    // Update slider values
    document.getElementById('cropWidth').value = currentCrop.width;
    document.getElementById('cropHeight').value = currentCrop.height;
    document.getElementById('cropX').value = currentCrop.x;
    document.getElementById('cropY').value = currentCrop.y;
    
    // Update display values
    document.getElementById('cropWidthValue').textContent = `${currentCrop.width}px`;
    document.getElementById('cropHeightValue').textContent = `${currentCrop.height}px`;
    document.getElementById('cropXValue').textContent = currentCrop.x;
    document.getElementById('cropYValue').textContent = currentCrop.y;
    document.getElementById('maxX').textContent = cropCanvas.width - currentCrop.width;
    document.getElementById('maxY').textContent = cropCanvas.height - currentCrop.height;
}

function drawCropOverlay() {
    // Clear canvas
    cropCtx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    
    // Draw original image
    cropCtx.drawImage(originalImage, 0, 0, cropCanvas.width, cropCanvas.height);
    
    // Draw dark overlay
    cropCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    cropCtx.fillRect(0, 0, cropCanvas.width, cropCanvas.height);
    
    // Clear crop area
    cropCtx.clearRect(currentCrop.x, currentCrop.y, currentCrop.width, currentCrop.height);
    cropCtx.drawImage(originalImage, 
        (currentCrop.x / cropCanvas.width) * originalImage.naturalWidth,
        (currentCrop.y / cropCanvas.height) * originalImage.naturalHeight,
        (currentCrop.width / cropCanvas.width) * originalImage.naturalWidth,
        (currentCrop.height / cropCanvas.height) * originalImage.naturalHeight,
        currentCrop.x, currentCrop.y, currentCrop.width, currentCrop.height);
    
    // Draw crop border
    cropCtx.strokeStyle = '#007bff';
    cropCtx.lineWidth = 2;
    cropCtx.strokeRect(currentCrop.x, currentCrop.y, currentCrop.width, currentCrop.height);
    
    // Draw corner handles
    const handleSize = 8;
    cropCtx.fillStyle = '#007bff';
    
    // Top-left
    cropCtx.fillRect(currentCrop.x - handleSize/2, currentCrop.y - handleSize/2, handleSize, handleSize);
    // Top-right
    cropCtx.fillRect(currentCrop.x + currentCrop.width - handleSize/2, currentCrop.y - handleSize/2, handleSize, handleSize);
    // Bottom-left
    cropCtx.fillRect(currentCrop.x - handleSize/2, currentCrop.y + currentCrop.height - handleSize/2, handleSize, handleSize);
    // Bottom-right
    cropCtx.fillRect(currentCrop.x + currentCrop.width - handleSize/2, currentCrop.y + currentCrop.height - handleSize/2, handleSize, handleSize);
}

function handleAspectRatioChange() {
    const selectedRatio = document.querySelector('input[name="aspectRatio"]:checked').value;
    
    if (selectedRatio === 'custom') {
        document.getElementById('customRatioRow').style.display = 'block';
    } else {
        document.getElementById('customRatioRow').style.display = 'none';
        
        if (selectedRatio !== 'free') {
            const [width, height] = selectedRatio.split(':').map(Number);
            const aspectRatio = width / height;
            
            if (currentCrop.width / currentCrop.height > aspectRatio) {
                currentCrop.width = currentCrop.height * aspectRatio;
            } else {
                currentCrop.height = currentCrop.width / aspectRatio;
            }
            
            updateCropControls();
            drawCropOverlay();
        }
    }
}

function updateCustomAspectRatio() {
    const width = parseInt(document.getElementById('customWidth').value);
    const height = parseInt(document.getElementById('customHeight').value);
    
    if (width > 0 && height > 0) {
        const aspectRatio = width / height;
        
        if (currentCrop.width / currentCrop.height > aspectRatio) {
            currentCrop.width = currentCrop.height * aspectRatio;
        } else {
            currentCrop.height = currentCrop.width / aspectRatio;
        }
        
        updateCropControls();
        drawCropOverlay();
    }
}

function updateCropSize() {
    currentCrop.width = parseInt(document.getElementById('cropWidth').value);
    currentCrop.height = parseInt(document.getElementById('cropHeight').value);
    
    // Check aspect ratio constraints
    const selectedRatio = document.querySelector('input[name="aspectRatio"]:checked').value;
    if (selectedRatio !== 'free' && selectedRatio !== 'custom') {
        const [width, height] = selectedRatio.split(':').map(Number);
        const aspectRatio = width / height;
        
        if (currentCrop.width / currentCrop.height > aspectRatio) {
            currentCrop.width = currentCrop.height * aspectRatio;
        } else {
            currentCrop.height = currentCrop.width / aspectRatio;
        }
    }
    
    // Ensure crop area doesn't exceed canvas bounds
    if (currentCrop.x + currentCrop.width > cropCanvas.width) {
        currentCrop.x = cropCanvas.width - currentCrop.width;
    }
    if (currentCrop.y + currentCrop.height > cropCanvas.height) {
        currentCrop.y = cropCanvas.height - currentCrop.height;
    }
    
    updateCropControls();
    drawCropOverlay();
}

function updateCropPosition() {
    currentCrop.x = parseInt(document.getElementById('cropX').value);
    currentCrop.y = parseInt(document.getElementById('cropY').value);
    
    updateCropControls();
    drawCropOverlay();
}

function resetCrop() {
    currentCrop.width = Math.min(400, cropCanvas.width);
    currentCrop.height = Math.min(300, cropCanvas.height);
    currentCrop.x = 0;
    currentCrop.y = 0;
    
    // Reset aspect ratio to free
    document.getElementById('free').checked = true;
    document.getElementById('customRatioRow').style.display = 'none';
    
    updateCropControls();
    drawCropOverlay();
}

function cropImage() {
    if (!originalImage) {
        showAlert('Please select an image first', 'warning');
        return;
    }
    
    // Calculate actual crop coordinates on original image
    const scaleX = originalImage.naturalWidth / cropCanvas.width;
    const scaleY = originalImage.naturalHeight / cropCanvas.height;
    
    const actualX = currentCrop.x * scaleX;
    const actualY = currentCrop.y * scaleY;
    const actualWidth = currentCrop.width * scaleX;
    const actualHeight = currentCrop.height * scaleY;
    
    // Create new canvas for cropped image
    const croppedCanvas = document.createElement('canvas');
    const croppedCtx = croppedCanvas.getContext('2d');
    
    croppedCanvas.width = actualWidth;
    croppedCanvas.height = actualHeight;
    
    // Draw cropped portion
    croppedCtx.drawImage(originalImage, actualX, actualY, actualWidth, actualHeight, 0, 0, actualWidth, actualHeight);
    
    // Convert to blob
    croppedCanvas.toBlob(function(blob) {
        displayResult(blob);
    }, selectedFile.type, 0.9);
}

function displayResult(blob) {
    const results = document.getElementById('results');
    results.innerHTML = '';
    
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'result-container fade-in';
    
    resultsContainer.innerHTML = `
        <h4 class="mb-4">
            <i class="fas fa-check-circle text-success me-2"></i>
            Crop Complete!
        </h4>
        <div class="text-center mb-4">
            <img src="${URL.createObjectURL(blob)}" class="img-fluid border rounded" alt="Cropped Image" style="max-height: 400px;">
        </div>
        <div class="text-center">
            <button class="btn btn-warning btn-lg" onclick="downloadCroppedImage()">
                <i class="fas fa-download me-2"></i>Download Cropped Image
            </button>
        </div>
    `;
    
    results.appendChild(resultsContainer);
    results.style.display = 'block';
    
    // Store blob for download
    window.croppedImageBlob = blob;
    
    // Scroll to results
    results.scrollIntoView({ behavior: 'smooth' });
}

function downloadCroppedImage() {
    if (window.croppedImageBlob) {
        const fileName = getCroppedFileName(selectedFile.name);
        downloadFile(window.croppedImageBlob, fileName);
    }
}

function getCroppedFileName(originalName) {
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    const extension = originalName.split('.').pop();
    return `${nameWithoutExt}_cropped.${extension}`;
}

function removeFile() {
    selectedFile = null;
    originalImage = null;
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('croppingInterface').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    document.getElementById('fileInput').value = '';
}
