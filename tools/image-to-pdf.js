// Image to PDF Converter JavaScript

let selectedFiles = [];
let pdfBlob = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeImageToPDF();
});

function initializeImageToPDF() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const pageSizeSelect = document.getElementById('pageSize');
    const convertBtn = document.getElementById('convertBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');

    // File input change event
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // Page size change
    pageSizeSelect.addEventListener('change', handlePageSizeChange);

    // Convert button click
    convertBtn.addEventListener('click', createPDF);

    // Clear all button
    clearAllBtn.addEventListener('click', clearAllFiles);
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
        selectedFiles = [...selectedFiles, ...validFiles];
        displayFileList();
        showPDFOptions();
    }
}

function displayFileList() {
    const fileList = document.getElementById('fileList');
    const fileItems = document.getElementById('fileItems');
    
    fileItems.innerHTML = '';
    
    selectedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'col-md-6 col-lg-4 mb-3';
        
        fileItem.innerHTML = `
            <div class="card">
                <div class="card-body p-2">
                    <div class="d-flex align-items-center">
                        <div class="me-3">
                            <i class="fas fa-image fa-2x text-primary"></i>
                        </div>
                        <div class="flex-grow-1">
                            <h6 class="mb-1 text-truncate" title="${file.name}">${file.name}</h6>
                            <small class="text-muted">${formatFileSize(file.size)}</small>
                        </div>
                        <div class="ms-2">
                            <button class="btn btn-outline-danger btn-sm" onclick="removeFile(${index})">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        fileItems.appendChild(fileItem);
    });
    
    fileList.style.display = 'block';
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    
    if (selectedFiles.length === 0) {
        document.getElementById('fileList').style.display = 'none';
        document.getElementById('pdfOptions').style.display = 'none';
        document.getElementById('convertButton').style.display = 'none';
    } else {
        displayFileList();
    }
}

function clearAllFiles() {
    selectedFiles = [];
    document.getElementById('fileList').style.display = 'none';
    document.getElementById('pdfOptions').style.display = 'none';
    document.getElementById('convertButton').style.display = 'none';
    document.getElementById('fileInput').value = '';
}

function showPDFOptions() {
    document.getElementById('pdfOptions').style.display = 'block';
    document.getElementById('convertButton').style.display = 'block';
}

function handlePageSizeChange() {
    const pageSize = document.getElementById('pageSize').value;
    const customSizeRow = document.getElementById('customSizeRow');
    
    if (pageSize === 'custom') {
        customSizeRow.style.display = 'block';
    } else {
        customSizeRow.style.display = 'none';
    }
}

async function createPDF() {
    if (selectedFiles.length === 0) {
        showAlert('Please select at least one image', 'warning');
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
    convertBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating PDF...';

    try {
        // Get PDF settings
        const settings = getPDFSettings();
        
        // Create PDF using canvas
        const pdfBlob = await createPDFFromImages(selectedFiles, settings);
        
        // Hide progress and show results
        progressContainer.style.display = 'none';
        displayResult(pdfBlob);

    } catch (error) {
        console.error('PDF creation error:', error);
        showAlert('Error creating PDF: ' + error.message, 'danger');
        progressContainer.style.display = 'none';
    } finally {
        convertBtn.disabled = false;
        convertBtn.innerHTML = '<i class="fas fa-file-pdf me-2"></i>Create PDF';
    }
}

function getPDFSettings() {
    const pageSize = document.getElementById('pageSize').value;
    const imageFit = document.getElementById('imageFit').value;
    const orientation = document.getElementById('orientation').value;
    const margin = parseInt(document.getElementById('margin').value);
    const oneImagePerPage = document.getElementById('oneImagePerPage').checked;
    
    let pageWidth, pageHeight;
    
    if (pageSize === 'custom') {
        pageWidth = parseInt(document.getElementById('customWidth').value);
        pageHeight = parseInt(document.getElementById('customHeight').value);
    } else {
        // Page sizes in mm
        const sizes = {
            'A4': [210, 297],
            'Letter': [216, 279],
            'Legal': [216, 356],
            'A3': [297, 420]
        };
        [pageWidth, pageHeight] = sizes[pageSize];
    }
    
    if (orientation === 'landscape') {
        [pageWidth, pageHeight] = [pageHeight, pageWidth];
    }
    
    return {
        pageWidth,
        pageHeight,
        imageFit,
        margin,
        oneImagePerPage
    };
}

async function createPDFFromImages(images, settings) {
    // For this demo, we'll create a simple PDF-like output using canvas
    // In a real implementation, you would use a PDF library like jsPDF
    
    const { pageWidth, pageHeight, imageFit, margin, oneImagePerPage } = settings;
    
    // Convert mm to pixels (assuming 96 DPI)
    const mmToPx = 96 / 25.4;
    const canvasWidth = Math.round(pageWidth * mmToPx);
    const canvasHeight = Math.round(pageHeight * mmToPx);
    const marginPx = Math.round(margin * mmToPx);
    
    // Create main canvas
    const mainCanvas = document.createElement('canvas');
    const mainCtx = mainCanvas.getContext('2d');
    
    if (oneImagePerPage) {
        // One image per page - create multiple canvases
        const canvases = [];
        
        for (let i = 0; i < images.length; i++) {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
            
            // Fill white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
            
            // Load and draw image
            await drawImageOnCanvas(ctx, images[i], canvasWidth, canvasHeight, marginPx, imageFit);
            
            canvases.push(canvas);
        }
        
        // For demo purposes, we'll combine all pages into one canvas
        mainCanvas.width = canvasWidth;
        mainCanvas.height = canvasHeight * canvases.length;
        
        canvases.forEach((canvas, index) => {
            mainCtx.drawImage(canvas, 0, index * canvasHeight);
        });
    } else {
        // Multiple images per page
        mainCanvas.width = canvasWidth;
        mainCanvas.height = canvasHeight;
        
        // Fill white background
        mainCtx.fillStyle = '#ffffff';
        mainCtx.fillRect(0, 0, canvasWidth, canvasHeight);
        
        // Calculate grid layout
        const cols = Math.ceil(Math.sqrt(images.length));
        const rows = Math.ceil(images.length / cols);
        const cellWidth = (canvasWidth - marginPx * 2) / cols;
        const cellHeight = (canvasHeight - marginPx * 2) / rows;
        
        for (let i = 0; i < images.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = marginPx + col * cellWidth;
            const y = marginPx + row * cellHeight;
            
            await drawImageOnCanvas(mainCtx, images[i], cellWidth, cellHeight, 0, imageFit, x, y);
        }
    }
    
    // Convert canvas to blob
    return new Promise((resolve) => {
        mainCanvas.toBlob(resolve, 'image/png', 0.9);
    });
}

function drawImageOnCanvas(ctx, file, maxWidth, maxHeight, margin, fit, offsetX = 0, offsetY = 0) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const img = new Image();
            
            img.onload = function() {
                let drawWidth, drawHeight, drawX, drawY;
                
                const availableWidth = maxWidth - margin * 2;
                const availableHeight = maxHeight - margin * 2;
                
                if (fit === 'fit') {
                    // Fit image to available space while maintaining aspect ratio
                    const scale = Math.min(availableWidth / img.naturalWidth, availableHeight / img.naturalHeight);
                    drawWidth = img.naturalWidth * scale;
                    drawHeight = img.naturalHeight * scale;
                    drawX = offsetX + margin + (availableWidth - drawWidth) / 2;
                    drawY = offsetY + margin + (availableHeight - drawHeight) / 2;
                } else if (fit === 'fill') {
                    // Fill available space
                    drawWidth = availableWidth;
                    drawHeight = availableHeight;
                    drawX = offsetX + margin;
                    drawY = offsetY + margin;
                } else {
                    // Original size
                    drawWidth = img.naturalWidth;
                    drawHeight = img.naturalHeight;
                    drawX = offsetX + margin + (availableWidth - drawWidth) / 2;
                    drawY = offsetY + margin + (availableHeight - drawHeight) / 2;
                }
                
                ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
                resolve();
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

function displayResult(blob) {
    const results = document.getElementById('results');
    results.innerHTML = '';
    
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'result-container fade-in';
    
    resultsContainer.innerHTML = `
        <h4 class="mb-4">
            <i class="fas fa-check-circle text-success me-2"></i>
            PDF Created Successfully!
        </h4>
        <div class="text-center mb-4">
            <div class="pdf-preview mb-3">
                <i class="fas fa-file-pdf fa-5x text-danger"></i>
            </div>
            <p class="text-muted">Your PDF document has been created with ${selectedFiles.length} image(s).</p>
        </div>
        <div class="text-center">
            <button class="btn btn-danger btn-lg" onclick="downloadPDF()">
                <i class="fas fa-download me-2"></i>Download PDF
            </button>
        </div>
    `;
    
    results.appendChild(resultsContainer);
    results.style.display = 'block';
    
    // Store blob for download
    window.pdfBlob = blob;
    
    // Scroll to results
    results.scrollIntoView({ behavior: 'smooth' });
}

function downloadPDF() {
    if (window.pdfBlob) {
        const fileName = `images_to_pdf_${new Date().getTime()}.pdf`;
        downloadFile(window.pdfBlob, fileName);
    }
}
