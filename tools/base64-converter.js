// Base64 Image Converter JavaScript

let selectedFile = null;
let base64String = '';

document.addEventListener('DOMContentLoaded', function() {
    initializeBase64Converter();
});

function initializeBase64Converter() {
    const fileInput = document.getElementById('fileInput');
    const uploadArea = document.getElementById('uploadArea');
    const removeFileBtn = document.getElementById('removeFile');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    // File input change event
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());

    // Remove file button
    removeFileBtn.addEventListener('click', removeFile);

    // Copy button
    copyBtn.addEventListener('click', copyBase64);

    // Download button
    downloadBtn.addEventListener('click', downloadBase64);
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
        convertToBase64();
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

function convertToBase64() {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        base64String = e.target.result;
        displayBase64Output();
    };
    
    reader.onerror = function() {
        showAlert('Failed to read file', 'danger');
    };
    
    reader.readAsDataURL(selectedFile);
}

function displayBase64Output() {
    const base64Output = document.getElementById('base64Output');
    const base64Text = document.getElementById('base64Text');
    const stringLength = document.getElementById('stringLength');
    const previewImage = document.getElementById('previewImage');
    
    // Display base64 string
    base64Text.value = base64String;
    stringLength.textContent = base64String.length.toLocaleString();
    
    // Show preview image
    previewImage.src = base64String;
    
    // Update code examples
    updateCodeExamples();
    
    // Show output section
    base64Output.style.display = 'block';
    
    // Scroll to output
    base64Output.scrollIntoView({ behavior: 'smooth' });
}

function updateCodeExamples() {
    const mimeType = selectedFile.type;
    
    // HTML example
    document.getElementById('htmlExample').textContent = `<img src="${base64String}" alt="Image">`;
    
    // CSS example
    document.getElementById('cssExample').textContent = `background-image: url('${base64String}');`;
    
    // JavaScript example
    document.getElementById('jsExample').textContent = `const imageData = '${base64String}';`;
    
    // Data URL example
    document.getElementById('dataUrlExample').textContent = base64String;
}

function copyBase64() {
    const base64Text = document.getElementById('base64Text');
    
    base64Text.select();
    base64Text.setSelectionRange(0, 99999); // For mobile devices
    
    try {
        document.execCommand('copy');
        showAlert('Base64 string copied to clipboard!', 'success');
    } catch (err) {
        // Fallback for modern browsers
        navigator.clipboard.writeText(base64String).then(() => {
            showAlert('Base64 string copied to clipboard!', 'success');
        }).catch(() => {
            showAlert('Failed to copy to clipboard', 'danger');
        });
    }
}

function downloadBase64() {
    const blob = new Blob([base64String], { type: 'text/plain' });
    const fileName = getBase64FileName(selectedFile.name);
    downloadFile(blob, fileName);
}

function getBase64FileName(originalName) {
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    return `${nameWithoutExt}_base64.txt`;
}

function copyExample(exampleId) {
    const exampleElement = document.getElementById(exampleId);
    const text = exampleElement.textContent;
    
    try {
        navigator.clipboard.writeText(text).then(() => {
            showAlert('Code example copied to clipboard!', 'success');
        }).catch(() => {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showAlert('Code example copied to clipboard!', 'success');
        });
    } catch (err) {
        showAlert('Failed to copy to clipboard', 'danger');
    }
}

function removeFile() {
    selectedFile = null;
    base64String = '';
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('base64Output').style.display = 'none';
    document.getElementById('fileInput').value = '';
}
