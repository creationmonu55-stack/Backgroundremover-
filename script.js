document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const btnBrowse = document.getElementById('btn-browse');
    const btnReset = document.getElementById('btn-reset');
    const btnDownload = document.getElementById('btn-download');

    const uploadState = document.getElementById('upload-state');
    const processingState = document.getElementById('processing-state');
    const resultState = document.getElementById('result-state');

    const originalWrapper = document.getElementById('original-wrapper');
    const resultWrapper = document.getElementById('result-wrapper');
    const progressBar = document.getElementById('progress-bar');
    const statusTitle = document.getElementById('status-title');

    // Modals
    const btnPrivacy = document.getElementById('btn-privacy');
    const closePrivacy = document.getElementById('close-privacy');
    const modalPrivacy = document.getElementById('modal-privacy');

    const btnTerms = document.getElementById('btn-terms');
    const closeTerms = document.getElementById('close-terms');
    const modalTerms = document.getElementById('modal-terms');

    // Provided Remove.bg API Key
    const API_KEY = '7boHJVjMhZtRswiLPBP8uwmR';

    // Modal Events
    btnPrivacy?.addEventListener('click', () => modalPrivacy?.classList.remove('hidden'));
    closePrivacy?.addEventListener('click', () => modalPrivacy?.classList.add('hidden'));

    btnTerms?.addEventListener('click', () => modalTerms?.classList.remove('hidden'));
    closeTerms?.addEventListener('click', () => modalTerms?.classList.add('hidden'));

    [modalPrivacy, modalTerms].forEach(modal => {
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        });
    });

    // File Selection
    btnBrowse?.addEventListener('click', () => fileInput?.click());

    fileInput?.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    });

    // Drag and Drop
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone?.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone?.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
        });
    });

    dropZone?.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        if (dt && dt.files.length > 0) {
            processFile(dt.files[0]);
        }
    });

    btnReset?.addEventListener('click', () => {
        if (fileInput) fileInput.value = '';
        if (originalWrapper) originalWrapper.innerHTML = '';
        if (resultWrapper) resultWrapper.innerHTML = '';
        if (progressBar) progressBar.style.width = '0%';
        
        resultState?.classList.add('hidden');
        processingState?.classList.add('hidden');
        uploadState?.classList.remove('hidden');
    });

    async function processFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image file (PNG, JPG, WEBP).');
            return;
        }

        uploadState?.classList.add('hidden');
        processingState?.classList.remove('hidden');
        if (progressBar) progressBar.style.width = '35%';

        // Display Original Image
        const fileUrl = URL.createObjectURL(file);
        const origImg = document.createElement('img');
        origImg.src = fileUrl;
        if (originalWrapper) {
            originalWrapper.innerHTML = '';
            originalWrapper.appendChild(origImg);
        }

        // Call API
        await removeBackground(file);
    }

    async function removeBackground(imageFile) {
        try {
            if (statusTitle) statusTitle.textContent = "Removing Background via Digitora AI...";
            if (progressBar) progressBar.style.width = '65%';

            const formData = new FormData();
            formData.append('image_file', imageFile);
            formData.append('size', 'auto');

            const response = await fetch('https://api.remove.bg/v1.0/removebg', {
                method: 'POST',
                headers: {
                    'X-Api-Key': API_KEY
                },
                body: formData
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.errors ? errData.errors[0].title : 'API Error');
            }

            const blob = await response.blob();
            const resultUrl = URL.createObjectURL(blob);

            const resImg = document.createElement('img');
            resImg.src = resultUrl;

            if (resultWrapper) {
                resultWrapper.innerHTML = '';
                resultWrapper.appendChild(resImg);
            }

            if (btnDownload) {
                btnDownload.href = resultUrl;
                btnDownload.download = `digitora_cutout_${Date.now()}.png`;
            }

            if (progressBar) progressBar.style.width = '100%';
            processingState?.classList.add('hidden');
            resultState?.classList.remove('hidden');

            refreshAdsense();

        } catch (error) {
            console.error("Error:", error);
            alert(`Error: ${error.message}`);
            btnReset?.click();
        }
    }

    function refreshAdsense() {
        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (e) {
            // Safe fallback
        }
    }
});
