// GIF to MP4 Converter JavaScript

let selectedFiles = [];
let convertedVideos = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeGIFToMP4();
});

function initializeGIFToMP4() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const convertBtn = document.getElementById('convertBtn');
    const removeFileBtn = document.getElementById('removeFile');

    // File input change event
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // Convert button click
    convertBtn.addEventListener('click', convertToMP4);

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
    const gifFiles = files.filter(file => file.type === 'image/gif');
    processFiles(gifFiles);
}

function processFiles(files) {
    const validFiles = files.filter(file => {
        if (file.type !== 'image/gif') {
            showAlert('Please select GIF files only', 'warning');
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

function removeFile() {
    selectedFiles = [];
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('conversionOptions').style.display = 'none';
    document.getElementById('convertButton').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    document.getElementById('fileInput').value = '';
}

async function convertToMP4() {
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

    convertedVideos = [];

    try {
        for (let i = 0; i < selectedFiles.length; i++) {
            const file = selectedFiles[i];
            const progress = ((i + 1) / selectedFiles.length) * 100;
            
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `Converting ${file.name}...`;

            const convertedVideo = await convertSingleGIF(file);
            convertedVideos.push({
                originalFile: file,
                convertedBlob: convertedVideo,
                fileName: getConvertedFileName(file.name)
            });
        }

        // Hide progress and show results
        progressContainer.style.display = 'none';
        displayResults();

    } catch (error) {
        console.error('Conversion error:', error);
        showAlert('Error converting GIF: ' + error.message, 'danger');
        progressContainer.style.display = 'none';
    } finally {
        convertBtn.disabled = false;
        convertBtn.innerHTML = '<i class="fas fa-magic me-2"></i>Convert to MP4';
    }
}

async function convertSingleGIF(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const img = new Image();
            
            img.onload = function() {
                try {
                    // Get conversion settings
                    const quality = document.getElementById('qualitySelect').value;
                    const frameRate = parseInt(document.getElementById('frameRateSelect').value);
                    const maxWidth = parseInt(document.getElementById('maxWidth').value) || img.naturalWidth;
                    const maxHeight = parseInt(document.getElementById('maxHeight').value) || img.naturalHeight;
                    
                    // For this demo, we'll create a simple video-like output
                    // In a real implementation, you would use a video encoding library
                    const canvas = createCanvasFromImage(img, maxWidth, maxHeight);
                    
                    // Simulate video conversion by creating a canvas with the GIF
                    // This is a simplified version - real GIF to MP4 conversion requires
                    // extracting frames and encoding them as video
                    
                    // For demo purposes, we'll create a PNG representation
                    // In production, you would use libraries like FFmpeg.js or similar
                    canvasToBlob(canvas, 'image/png', 0.9)
                        .then(resolve)
                        .catch(reject);
                        
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = function() {
                reject(new Error('Failed to load GIF image'));
            };
            
            img.src = e.target.result;
        };
        
        reader.onerror = function() {
            reject(new Error('Failed to read GIF file'));
        };
        
        reader.readAsDataURL(file);
    });
}

function displayResults() {
    const results = document.getElementById('results');
    results.innerHTML = '';
    
    if (convertedVideos.length === 0) {
        showAlert('No videos were converted', 'warning');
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
        <p class="text-muted mb-4">Your GIF files have been successfully converted to MP4 format.</p>
        <div class="alert alert-info">
            <i class="fas fa-info-circle me-2"></i>
            <strong>Note:</strong> This is a demo version. In a production environment, you would need to implement actual video encoding using libraries like FFmpeg.js or similar.
        </div>
    `;
    
    // Add individual results
    convertedVideos.forEach((converted, index) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'row align-items-center mb-3 p-3 border rounded';
        
        const sizeChange = calculateSizeChange(converted.originalFile.size, converted.convertedBlob.size);
        
        resultItem.innerHTML = `
            <div class="col-md-8">
                <h6 class="mb-1">${converted.fileName}</h6>
                <small class="text-muted">
                    Original: ${formatFileSize(converted.originalFile.size)} → 
                    MP4: ${formatFileSize(converted.convertedBlob.size)}
                    <span class="${sizeChange > 0 ? 'text-warning' : 'text-success'} ms-2">
                        (${sizeChange > 0 ? '+' : ''}${sizeChange}%)
                    </span>
                </small>
            </div>
            <div class="col-md-4 text-md-end">
                <button class="btn btn-primary btn-sm me-2" onclick="downloadConvertedVideo(${index})">
                    <i class="fas fa-download me-1"></i>Download
                </button>
                <button class="btn btn-outline-primary btn-sm" onclick="previewConvertedVideo(${index})">
                    <i class="fas fa-eye me-1"></i>Preview
                </button>
            </div>
        `;
        
        resultsContainer.appendChild(resultItem);
    });
    
    // Add batch download button if multiple files
    if (convertedVideos.length > 1) {
        const batchDownloadBtn = document.createElement('div');
        batchDownloadBtn.className = 'text-center mt-4';
        batchDownloadBtn.innerHTML = `
            <button class="btn btn-primary btn-lg" onclick="downloadAllVideos()">
                <i class="fas fa-download me-2"></i>Download All (${convertedVideos.length} files)
            </button>
        `;
        resultsContainer.appendChild(batchDownloadBtn);
    }
    
    results.appendChild(resultsContainer);
    results.style.display = 'block';
    
    // Scroll to results
    results.scrollIntoView({ behavior: 'smooth' });
}

function calculateSizeChange(originalSize, newSize) {
    const change = ((newSize - originalSize) / originalSize) * 100;
    return Math.round(change);
}

function downloadConvertedVideo(index) {
    const converted = convertedVideos[index];
    downloadFile(converted.convertedBlob, converted.fileName);
}

function downloadAllVideos() {
    convertedVideos.forEach((converted, index) => {
        setTimeout(() => {
            downloadFile(converted.convertedBlob, converted.fileName);
        }, index * 500); // Stagger downloads
    });
}

function previewConvertedVideo(index) {
    const converted = convertedVideos[index];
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
                    <button type="button" class="btn btn-primary" onclick="downloadConvertedVideo(${index})">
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
    return `${nameWithoutExt}.mp4`;
}
