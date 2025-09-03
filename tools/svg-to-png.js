// SVG to PNG Converter JavaScript

let selectedFiles = [];
let convertedImages = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeSVGToPNG();
});

function initializeSVGToPNG() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const backgroundSelect = document.getElementById('backgroundSelect');
    const customColorRow = document.getElementById('customColorRow');
    const maintainAspectRatio = document.getElementById('maintainAspectRatio');
    const convertBtn = document.getElementById('convertBtn');
    const removeFileBtn = document.getElementById('removeFile');

    // File input change event
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // Background selection change
    backgroundSelect.addEventListener('change', handleBackgroundChange);

    // Maintain aspect ratio change
    maintainAspectRatio.addEventListener('change', handleAspectRatioChange);

    // Width/Height input changes
    document.getElementById('outputWidth').addEventListener('input', handleDimensionChange);
    document.getElementById('outputHeight').addEventListener('input', handleDimensionChange);

    // Convert button click
    convertBtn.addEventListener('click', convertToPNG);

    // Remove file button
    removeFileBtn.addEventListener('click', removeFile);
}

function handleFileSelect(event) {
    const files = Array.from(event.target.files);
    processFiles(files);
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
    
    const files = Array.from(event.dataTransfer.files);
    const svgFiles = files.filter(file => 
        file.type === 'image/svg+xml' || 
        file.name.toLowerCase().endsWith('.svg')
    );
    processFiles(svgFiles);
}

function processFiles(files) {
    const validFiles = files.filter(file => {
        const isSVG = file.type === 'image/svg+xml' || 
                     file.name.toLowerCase().endsWith('.svg');
        
        if (!isSVG) {
            showAlert('Please select SVG files only', 'warning');
            return false;
        }
        
        try {
            validateImageFile(file);
            return true;
        } catch (error) {
            showAlert(error.message, 'danger');
            return false;
        }
    });

    if (validFiles.length > 0) {
        selectedFiles = validFiles;
        displayFileInfo();
        showConversionOptions();
    }
}

function displayFileInfo() {
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileSize = document.getElementById('fileSize');
    
    if (selectedFiles.length === 1) {
        fileName.textContent = selectedFiles[0].name;
        fileSize.textContent = formatFileSize(selectedFiles[0].size);
    } else {
        fileName.textContent = `${selectedFiles.length} files selected`;
        const totalSize = selectedFiles.reduce((sum, file) => sum + file.size, 0);
        fileSize.textContent = `Total size: ${formatFileSize(totalSize)}`;
    }
    
    fileInfo.style.display = 'block';
}

function showConversionOptions() {
    document.getElementById('conversionOptions').style.display = 'block';
    document.getElementById('convertButton').style.display = 'block';
}

function handleBackgroundChange() {
    const backgroundSelect = document.getElementById('backgroundSelect');
    const customColorRow = document.getElementById('customColorRow');
    
    if (backgroundSelect.value === 'custom') {
        customColorRow.style.display = 'block';
    } else {
        customColorRow.style.display = 'none';
    }
}

function handleAspectRatioChange() {
    const maintainAspectRatio = document.getElementById('maintainAspectRatio');
    const widthInput = document.getElementById('outputWidth');
    const heightInput = document.getElementById('outputHeight');
    
    if (maintainAspectRatio.checked) {
        // Store original aspect ratio when first file is loaded
        if (selectedFiles.length > 0 && !window.originalAspectRatio) {
            const width = parseInt(widthInput.value);
            const height = parseInt(heightInput.value);
            window.originalAspectRatio = width / height;
        }
    }
}

function handleDimensionChange() {
    const maintainAspectRatio = document.getElementById('maintainAspectRatio');
    const widthInput = document.getElementById('outputWidth');
    const heightInput = document.getElementById('outputHeight');
    
    if (maintainAspectRatio.checked && window.originalAspectRatio) {
        const aspectRatio = window.originalAspectRatio;
        const changedInput = event.target;
        
        if (changedInput === widthInput) {
            const newHeight = Math.round(parseInt(widthInput.value) / aspectRatio);
            heightInput.value = newHeight;
        } else if (changedInput === heightInput) {
            const newWidth = Math.round(parseInt(heightInput.value) * aspectRatio);
            widthInput.value = newWidth;
        }
    }
}

function removeFile() {
    selectedFiles = [];
    window.originalAspectRatio = null;
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('conversionOptions').style.display = 'none';
    document.getElementById('convertButton').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    document.getElementById('fileInput').value = '';
}

async function convertToPNG() {
    if (selectedFiles.length === 0) {
        showAlert('Please select a file first', 'warning');
        return;
    }

    const convertBtn = document.getElementById('convertBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.querySelector('.progress-bar');
    const progressText = document.getElementById('progressText');
    const results = document.getElementById('results');

    // Show progress
    progressContainer.style.display = 'block';
    convertBtn.disabled = true;
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Converting...';

    convertedImages = [];

    try {
        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const progress = ((i + 1) / selectedFiles.length) * 100;
            
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `Converting ${file.name}...`;

            const convertedImage = await convertSingleImage(file);
            convertedImages.push({
                originalFile: file,
                convertedBlob: convertedImage,
                fileName: getConvertedFileName(file.name)
            });
        }

        // Hide progress and show results
        progressContainer.style.display = 'none';
        displayResults();

    } catch (error) {
        console.error('Conversion error:', error);
        showAlert('Error converting image: ' + error.message, 'danger');
        progressContainer.style.display = 'none';
    } finally {
        convertBtn.disabled = false;
        convertBtn.innerHTML = '<i class="fas fa-magic me-2"></i>Convert to PNG';
    }
}

async function convertSingleImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const svgData = e.target.result;
            const img = new Image();
            
            img.onload = function() {
                try {
                    // Get conversion options
                    const outputWidth = parseInt(document.getElementById('outputWidth').value);
                    const outputHeight = parseInt(document.getElementById('outputHeight').value);
                    const quality = parseFloat(document.getElementById('qualitySelect').value);
                    const backgroundType = document.getElementById('backgroundSelect').value;
                    
                    // Create canvas
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = outputWidth;
                    canvas.height = outputHeight;
                    
                    // Handle background
                    if (backgroundType !== 'transparent') {
                        let backgroundColor = '#ffffff';
                        
                        if (backgroundType === 'white') {
                            backgroundColor = '#ffffff';
                        } else if (backgroundType === 'black') {
                            backgroundColor = '#000000';
                        } else if (backgroundType === 'custom') {
                            backgroundColor = document.getElementById('customColor').value;
                        }
                        
                        // Fill background
                        ctx.fillStyle = backgroundColor;
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                    }
                    
                    // Draw SVG image
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    
                    // Convert to blob
                    canvasToBlob(canvas, 'image/png', quality)
                        .then(resolve)
                        .catch(reject);
                        
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = function() {
                reject(new Error('Failed to load SVG image'));
            };
            
            img.src = svgData;
        };
        
        reader.onerror = function() {
            reject(new Error('Failed to read SVG file'));
        };
        
        reader.readAsDataURL(file);
    });
}

function displayResults() {
    const results = document.getElementById('results');
    results.innerHTML = '';
    
    if (convertedImages.length === 0) {
        showAlert('No images were converted', 'warning');
        return;
    }
    
    // Create results container
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'result-container fade-in';
    
    resultsContainer.innerHTML = `
        <h4 class="mb-4">
            <i class="fas fa-check-circle text-success me-2"></i>
            Conversion Complete!
        </h4>
        <p class="text-muted mb-4">Your SVG images have been successfully converted to PNG format.</p>
    `;
    
    // Add individual results
    convertedImages.forEach((converted, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'row align-items-center mb-3 p-3 border rounded';
        
        const outputWidth = document.getElementById('outputWidth').value;
        const outputHeight = document.getElementById('outputHeight').value;
        
        resultItem.innerHTML = `
            <div class="col-md-8">
                <h6 class="mb-1">${converted.fileName}</h6>
                <small class="text-muted">
                    Original: ${formatFileSize(converted.originalFile.size)} → 
                    PNG: ${formatFileSize(converted.convertedBlob.size)} (${outputWidth}×${outputHeight}px)
                </small>
            </div>
            <div class="col-md-4 text-md-end">
                <button class="btn btn-danger btn-sm me-2" onclick="downloadConvertedImage(${index})">
                    <i class="fas fa-download me-1"></i>Download
                </button>
                <button class="btn btn-outline-primary btn-sm" onclick="previewConvertedImage(${index})">
                    <i class="fas fa-eye me-1"></i>Preview
                </button>
            </div>
        `;
        
        resultsContainer.appendChild(resultItem);
    });
    
    // Add batch download button if multiple files
    if (convertedImages.length > 1) {
        const batchDownloadBtn = document.createElement('div');
        batchDownloadBtn.className = 'text-center mt-4';
        batchDownloadBtn.innerHTML = `
            <button class="btn btn-primary btn-lg" onclick="downloadAllImages()">
                <i class="fas fa-download me-2"></i>Download All (${convertedImages.length} files)
            </button>
        `;
        resultsContainer.appendChild(batchDownloadBtn);
    }
    
    results.appendChild(resultsContainer);
    results.style.display = 'block';
    
    // Scroll to results
    results.scrollIntoView({ behavior: 'smooth' });
}

function downloadConvertedImage(index) {
    const converted = convertedImages[index];
    downloadFile(converted.convertedBlob, converted.fileName);
}

function downloadAllImages() {
    convertedImages.forEach((converted, index) => {
        setTimeout(() => {
            downloadFile(converted.convertedBlob, converted.fileName);
        }, index * 500); // Stagger downloads
    });
}

function previewConvertedImage(index) {
    const converted = convertedImages[index];
    const url = URL.createObjectURL(converted.convertedBlob);
    
    // Create modal for preview
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Preview: ${converted.fileName}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body text-center">
                    <img src="${url}" class="img-fluid" alt="Preview">
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-danger" onclick="downloadConvertedImage(${index})">
                        <i class="fas fa-download me-1"></i>Download
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    
    // Clean up URL when modal is hidden
    modal.addEventListener('hidden.bs.modal', () => {
        URL.revokeObjectURL(url);
        document.body.removeChild(modal);
    });
}

function getConvertedFileName(originalName) {
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    return `${nameWithoutExt}.png`;
}
