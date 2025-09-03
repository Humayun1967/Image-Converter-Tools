// Image Compressor JavaScript

let selectedFiles = [];
let compressedImages = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeImageCompressor();
});

function initializeImageCompressor() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const compressBtn = document.getElementById('compressBtn');
    const removeFileBtn = document.getElementById('removeFile');

    // File input change event
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // Compress button click
    compressBtn.addEventListener('click', compressImages);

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
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    processFiles(imageFiles);
}

function processFiles(files) {
    const validFiles = files.filter(file => {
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
        showCompressionOptions();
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

function showCompressionOptions() {
    document.getElementById('compressionOptions').style.display = 'block';
    document.getElementById('compressButton').style.display = 'block';
}

function removeFile() {
    selectedFiles = [];
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('compressionOptions').style.display = 'none';
    document.getElementById('compressButton').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    document.getElementById('fileInput').value = '';
}

async function compressImages() {
    if (selectedFiles.length === 0) {
        showAlert('Please select a file first', 'warning');
        return;
    }

    const compressBtn = document.getElementById('compressBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.querySelector('.progress-bar');
    const progressText = document.getElementById('progressText');
    const results = document.getElementById('results');

    // Show progress
    progressContainer.style.display = 'block';
    compressBtn.disabled = true;
    compressBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Compressing...';

    compressedImages = [];

    try {
        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const progress = ((i + 1) / selectedFiles.length) * 100;
            
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `Compressing ${file.name}...`;

            const compressedImage = await compressSingleImage(file);
            compressedImages.push({
                originalFile: file,
                compressedBlob: compressedImage,
                fileName: getCompressedFileName(file.name)
            });
        }

        // Hide progress and show results
        progressContainer.style.display = 'none';
        displayResults();

    } catch (error) {
        console.error('Compression error:', error);
        showAlert('Error compressing image: ' + error.message, 'danger');
        progressContainer.style.display = 'none';
    } finally {
        compressBtn.disabled = false;
        compressBtn.innerHTML = '<i class="fas fa-compress me-2"></i>Compress Images';
    }
}

async function compressSingleImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const img = new Image();
            
            img.onload = function() {
                try {
                    // Get compression settings
                    const quality = parseFloat(document.getElementById('qualitySelect').value);
                    const maxWidth = parseInt(document.getElementById('maxWidth').value) || img.naturalWidth;
                    const maxHeight = parseInt(document.getElementById('maxHeight').value) || img.naturalHeight;
                    const outputFormat = document.getElementById('formatSelect').value;
                    
                    // Calculate new dimensions
                    let newWidth = img.naturalWidth;
                    let newHeight = img.naturalHeight;
                    
                    if (maxWidth < img.naturalWidth || maxHeight < img.naturalHeight) {
                        const aspectRatio = img.naturalWidth / img.naturalHeight;
                        
                        if (maxWidth / maxHeight > aspectRatio) {
                            newHeight = maxHeight;
                            newWidth = maxHeight * aspectRatio;
                        } else {
                            newWidth = maxWidth;
                            newHeight = maxWidth / aspectRatio;
                        }
                    }
                    
                    // Create canvas with new dimensions
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = newWidth;
                    canvas.height = newHeight;
                    
                    // Draw image with new dimensions
                    ctx.drawImage(img, 0, 0, newWidth, newHeight);
                    
                    // Determine output format
                    let mimeType = file.type;
                    if (outputFormat !== 'original') {
                        switch (outputFormat) {
                            case 'jpg':
                                mimeType = 'image/jpeg';
                                break;
                            case 'png':
                                mimeType = 'image/png';
                                break;
                            case 'webp':
                                mimeType = 'image/webp';
                                break;
                        }
                    }
                    
                    // Convert to blob
                    canvasToBlob(canvas, mimeType, quality)
                        .then(resolve)
                        .catch(reject);
                        
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = function() {
                reject(new Error('Failed to load image'));
            };
            
            img.src = e.target.result;
        };
        
        reader.onerror = function() {
            reject(new Error('Failed to read file'));
        };
        
        reader.readAsDataURL(file);
    });
}

function displayResults() {
    const results = document.getElementById('results');
    results.innerHTML = '';
    
    if (compressedImages.length === 0) {
        showAlert('No images were compressed', 'warning');
        return;
    }
    
    // Calculate total savings
    const originalTotalSize = compressedImages.reduce((sum, img) => sum + img.originalFile.size, 0);
    const compressedTotalSize = compressedImages.reduce((sum, img) => sum + img.compressedBlob.size, 0);
    const totalSavings = ((originalTotalSize - compressedTotalSize) / originalTotalSize) * 100;
    
    // Create results container
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'result-container fade-in';
    
    resultsContainer.innerHTML = `
        <h4 class="mb-4">
            <i class="fas fa-check-circle text-success me-2"></i>
            Compression Complete!
        </h4>
        <div class="row text-center mb-4">
            <div class="col-md-4">
                <div class="compression-stat">
                    <h5 class="text-primary">${formatFileSize(originalTotalSize)}</h5>
                    <small class="text-muted">Original Size</small>
                </div>
            </div>
            <div class="col-md-4">
                <div class="compression-stat">
                    <h5 class="text-success">${formatFileSize(compressedTotalSize)}</h5>
                    <small class="text-muted">Compressed Size</small>
                </div>
            </div>
            <div class="col-md-4">
                <div class="compression-stat">
                    <h5 class="text-info">${Math.round(totalSavings)}%</h5>
                    <small class="text-muted">Space Saved</small>
                </div>
            </div>
        </div>
    `;
    
    // Add individual results
    compressedImages.forEach((compressed, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'row align-items-center mb-3 p-3 border rounded';
        
        const compressionRatio = calculateCompressionRatio(compressed.originalFile.size, compressed.compressedBlob.size);
        
        resultItem.innerHTML = `
            <div class="col-md-8">
                <h6 class="mb-1">${compressed.fileName}</h6>
                <small class="text-muted">
                    Original: ${formatFileSize(compressed.originalFile.size)} → 
                    Compressed: ${formatFileSize(compressed.compressedBlob.size)}
                    <span class="text-success ms-2">(${compressionRatio}% smaller)</span>
                </small>
            </div>
            <div class="col-md-4 text-md-end">
                <button class="btn btn-success btn-sm me-2" onclick="downloadCompressedImage(${index})">
                    <i class="fas fa-download me-1"></i>Download
                </button>
                <button class="btn btn-outline-primary btn-sm" onclick="previewCompressedImage(${index})">
                    <i class="fas fa-eye me-1"></i>Preview
                </button>
            </div>
        `;
        
        resultsContainer.appendChild(resultItem);
    });
    
    // Add batch download button if multiple files
    if (compressedImages.length > 1) {
        const batchDownloadBtn = document.createElement('div');
        batchDownloadBtn.className = 'text-center mt-4';
        batchDownloadBtn.innerHTML = `
            <button class="btn btn-primary btn-lg" onclick="downloadAllCompressedImages()">
                <i class="fas fa-download me-2"></i>Download All (${compressedImages.length} files)
            </button>
        `;
        resultsContainer.appendChild(batchDownloadBtn);
    }
    
    results.appendChild(resultsContainer);
    results.style.display = 'block';
    
    // Scroll to results
    results.scrollIntoView({ behavior: 'smooth' });
}

function calculateCompressionRatio(originalSize, compressedSize) {
    const ratio = ((originalSize - compressedSize) / originalSize) * 100;
    return Math.round(ratio);
}

function downloadCompressedImage(index) {
    const compressed = compressedImages[index];
    downloadFile(compressed.compressedBlob, compressed.fileName);
}

function downloadAllCompressedImages() {
    compressedImages.forEach((compressed, index) => {
        setTimeout(() => {
            downloadFile(compressed.compressedBlob, compressed.fileName);
        }, index * 500); // Stagger downloads
    });
}

function previewCompressedImage(index) {
    const compressed = compressedImages[index];
    const url = URL.createObjectURL(compressed.compressedBlob);
    
    // Create modal for preview
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Preview: ${compressed.fileName}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body text-center">
                    <img src="${url}" class="img-fluid" alt="Preview">
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-success" onclick="downloadCompressedImage(${index})">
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

function getCompressedFileName(originalName) {
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    const outputFormat = document.getElementById('formatSelect').value;
    
    if (outputFormat === 'original') {
        return originalName;
    } else {
        return `${nameWithoutExt}_compressed.${outputFormat}`;
    }
}
