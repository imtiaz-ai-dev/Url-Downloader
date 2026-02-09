// DOM Elements
const fetchBtn = document.getElementById('fetchBtn');
const previewBtn = document.getElementById('previewBtn');
const videoUrlInput = document.getElementById('videoUrl');
const playlistUrlInput = document.getElementById('playlistUrl');
const batchUrlsInput = document.getElementById('batchUrls');
const resolutionSelect = document.getElementById('resolution');
const formatSelect = document.getElementById('format');
const clearBtn = document.getElementById('clearBtn');
const pasteBtn = document.getElementById('pasteBtn');
const toggleAdvanced = document.getElementById('toggleAdvanced');
const advancedContent = document.getElementById('advancedContent');
const loader = document.getElementById('loader');
const result = document.getElementById('result');
const error = document.getElementById('error');
const success = document.getElementById('success');
const thumbnail = document.getElementById('thumbnail');
const videoTitle = document.getElementById('videoTitle');
const videoDuration = document.getElementById('videoDuration');
const videoViews = document.getElementById('videoViews');
const videoAuthor = document.getElementById('videoAuthor');
const videoSize = document.getElementById('videoSize');
const downloadOptions = document.getElementById('downloadOptions');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');
const totalDownloads = document.getElementById('totalDownloads');
const themeToggle = document.getElementById('themeToggle');
const shareBtn = document.getElementById('shareBtn');
const copyBtn = document.getElementById('copyBtn');
const qrBtn = document.getElementById('qrBtn');
const playPreview = document.getElementById('playPreview');
const downloadAll = document.getElementById('downloadAll');

// State
let downloadHistory = JSON.parse(localStorage.getItem('downloadHistory')) || [];
let downloadCount = parseInt(localStorage.getItem('downloadCount')) || 0;
let currentVideoData = null;
let activeTab = 'single';

// Initialize
init();

function init() {
    createParticles();
    updateDownloadCount();
    renderHistory();
    attachEventListeners();
    loadTheme();
}

// Event Listeners
function attachEventListeners() {
    fetchBtn.addEventListener('click', handleFetch);
    previewBtn.addEventListener('click', handlePreview);
    clearBtn.addEventListener('click', clearInput);
    pasteBtn.addEventListener('click', handlePaste);
    videoUrlInput.addEventListener('input', handleInputChange);
    toggleAdvanced.addEventListener('click', toggleAdvancedOptions);
    clearHistory.addEventListener('click', clearAllHistory);
    themeToggle.addEventListener('click', toggleTheme);
    shareBtn.addEventListener('click', handleShare);
    copyBtn.addEventListener('click', handleCopy);
    qrBtn.addEventListener('click', handleQR);
    playPreview.addEventListener('click', handlePlayPreview);
    downloadAll.addEventListener('click', handleDownloadAll);
    
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
    
    document.querySelectorAll('.platform-card').forEach(card => {
        card.addEventListener('click', () => {
            card.style.transform = 'scale(0.95)';
            setTimeout(() => card.style.transform = '', 100);
        });
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => filterDownloads(btn.dataset.filter));
    });
}

function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

function handleInputChange() {
    if (videoUrlInput.value.trim()) {
        clearBtn.classList.add('show');
    } else {
        clearBtn.classList.remove('show');
    }
}

function clearInput() {
    videoUrlInput.value = '';
    clearBtn.classList.remove('show');
    videoUrlInput.focus();
}

async function handlePaste() {
    try {
        const text = await navigator.clipboard.readText();
        videoUrlInput.value = text;
        handleInputChange();
        showSuccess('URL pasted from clipboard!');
    } catch (err) {
        showError('Failed to paste from clipboard');
    }
}

function toggleAdvancedOptions() {
    toggleAdvanced.classList.toggle('active');
    advancedContent.classList.toggle('show');
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

async function handleFetch() {
    let url = '';
    
    if (activeTab === 'single') {
        url = videoUrlInput.value.trim();
    } else if (activeTab === 'playlist') {
        url = playlistUrlInput.value.trim();
    } else if (activeTab === 'batch') {
        const urls = batchUrlsInput.value.trim().split('\n').filter(u => u);
        if (urls.length === 0) {
            showError('Please enter at least one URL');
            return;
        }
        handleBatchDownload(urls);
        return;
    }
    
    if (!url) {
        showError('Please enter a video URL');
        return;
    }

    if (!isValidUrl(url)) {
        showError('Please enter a valid URL');
        return;
    }

    hideMessages();
    hideResult();
    showLoader();
    fetchBtn.disabled = true;
    previewBtn.disabled = true;

    try {
        await simulateVideoFetch(url);
        showSuccess('Video information retrieved successfully!');
    } catch (err) {
        showError('Failed to fetch video. Please try again.');
    } finally {
        hideLoader();
        fetchBtn.disabled = false;
        previewBtn.disabled = false;
    }
}

async function handlePreview() {
    const url = videoUrlInput.value.trim();
    if (!url) {
        showError('Please enter a video URL');
        return;
    }
    showSuccess('Preview feature coming soon!');
}

async function handleBatchDownload(urls) {
    hideMessages();
    showLoader();
    fetchBtn.disabled = true;

    for (let i = 0; i < urls.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        showSuccess(`Processing ${i + 1}/${urls.length}: ${urls[i].substring(0, 50)}...`);
    }

    hideLoader();
    fetchBtn.disabled = false;
    showSuccess(`Successfully processed ${urls.length} videos!`);
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

async function simulateVideoFetch(url) {
    await new Promise(resolve => setTimeout(resolve, 2500));

    const platform = detectPlatform(url);
    const quality = resolutionSelect.value;
    const format = formatSelect.value;

    const videoData = {
        title: `Amazing ${platform} Video - Professional Content`,
        thumbnail: 'https://via.placeholder.com/600x340/667eea/ffffff?text=Video+Preview',
        duration: '5:42',
        views: '1.2M',
        author: 'Content Creator',
        size: '125 MB',
        platform: platform,
        url: url,
        formats: generateFormats(format)
    };

    currentVideoData = videoData;
    displayResult(videoData);
    addToHistory(videoData);
}

function generateFormats(selectedFormat) {
    if (selectedFormat === 'mp3' || selectedFormat === 'm4a') {
        return [
            { quality: '320kbps', size: '8.5 MB', format: selectedFormat.toUpperCase(), type: 'audio' },
            { quality: '256kbps', size: '6.8 MB', format: selectedFormat.toUpperCase(), type: 'audio' },
            { quality: '192kbps', size: '5.1 MB', format: selectedFormat.toUpperCase(), type: 'audio' },
            { quality: '128kbps', size: '3.4 MB', format: selectedFormat.toUpperCase(), type: 'audio' }
        ];
    }

    return [
        { quality: '2160p (4K)', size: '450 MB', format: selectedFormat.toUpperCase(), type: 'video' },
        { quality: '1440p (2K)', size: '280 MB', format: selectedFormat.toUpperCase(), type: 'video' },
        { quality: '1080p', size: '180 MB', format: selectedFormat.toUpperCase(), type: 'video' },
        { quality: '720p', size: '95 MB', format: selectedFormat.toUpperCase(), type: 'video' },
        { quality: '480p', size: '55 MB', format: selectedFormat.toUpperCase(), type: 'video' },
        { quality: '360p', size: '30 MB', format: selectedFormat.toUpperCase(), type: 'video' }
    ];
}

function detectPlatform(url) {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
    if (url.includes('tiktok.com')) return 'TikTok';
    if (url.includes('instagram.com')) return 'Instagram';
    if (url.includes('facebook.com')) return 'Facebook';
    if (url.includes('twitter.com') || url.includes('x.com')) return 'Twitter';
    if (url.includes('vimeo.com')) return 'Vimeo';
    return 'Unknown Platform';
}

function displayResult(data) {
    videoTitle.textContent = data.title;
    thumbnail.src = data.thumbnail;
    videoDuration.textContent = `⏱️ ${data.duration}`;
    videoViews.textContent = `👁️ ${data.views} views`;
    videoAuthor.textContent = `👤 ${data.author}`;
    videoSize.textContent = `💾 ${data.size}`;
    
    downloadOptions.innerHTML = '';
    
    data.formats.forEach((format, index) => {
        const btn = document.createElement('button');
        btn.className = 'download-btn';
        btn.dataset.type = format.type;
        btn.innerHTML = `
            <div class="download-info">
                <span>${format.type === 'audio' ? '🎵' : '📹'}</span>
                <span class="quality-badge">${format.quality}</span>
                <span>${format.format}</span>
            </div>
            <span>📥 ${format.size}</span>
        `;
        btn.onclick = () => downloadVideo(format, data);
        btn.style.animationDelay = `${index * 0.1}s`;
        downloadOptions.appendChild(btn);
    });

    showResult();
}

function filterDownloads(filter) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    document.querySelectorAll('.download-btn').forEach(btn => {
        if (filter === 'all') {
            btn.style.display = 'flex';
        } else {
            btn.style.display = btn.dataset.type === filter ? 'flex' : 'none';
        }
    });
}

function downloadVideo(format, videoData) {
    incrementDownloadCount();
    showSuccess(`Downloading ${format.quality} ${format.format}...`);
    
    setTimeout(() => {
        showSuccess(`Download started! ${format.quality} - ${format.size}`);
    }, 500);
}

function handleDownloadAll() {
    if (!currentVideoData) return;
    showSuccess('Downloading all formats... This may take a while.');
    incrementDownloadCount();
}

function handleShare() {
    if (navigator.share && currentVideoData) {
        navigator.share({
            title: currentVideoData.title,
            url: currentVideoData.url
        }).then(() => showSuccess('Shared successfully!'))
          .catch(() => showError('Failed to share'));
    } else {
        showError('Share not supported on this browser');
    }
}

async function handleCopy() {
    if (!currentVideoData) return;
    try {
        await navigator.clipboard.writeText(currentVideoData.url);
        showSuccess('Link copied to clipboard!');
    } catch (err) {
        showError('Failed to copy link');
    }
}

function handleQR() {
    if (!currentVideoData) return;
    showSuccess('QR Code generation coming soon!');
}

function handlePlayPreview() {
    showSuccess('Video preview coming soon!');
}

function addToHistory(videoData) {
    const historyItem = {
        ...videoData,
        timestamp: new Date().toISOString(),
        id: Date.now()
    };

    downloadHistory.unshift(historyItem);
    if (downloadHistory.length > 10) {
        downloadHistory = downloadHistory.slice(0, 10);
    }

    localStorage.setItem('downloadHistory', JSON.stringify(downloadHistory));
    renderHistory();
}

function renderHistory() {
    if (downloadHistory.length === 0) {
        historyList.innerHTML = '<p style="text-align: center; color: var(--gray);">No download history yet</p>';
        return;
    }

    historyList.innerHTML = downloadHistory.map(item => `
        <div class="history-item">
            <img src="${item.thumbnail}" alt="Thumbnail" class="history-thumb">
            <div class="history-info">
                <div class="history-title">${item.title}</div>
                <div class="history-time">${formatTime(item.timestamp)} - ${item.platform}</div>
            </div>
        </div>
    `).join('');
}

function clearAllHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        downloadHistory = [];
        localStorage.setItem('downloadHistory', JSON.stringify(downloadHistory));
        renderHistory();
        showSuccess('History cleared successfully!');
    }
}

function incrementDownloadCount() {
    downloadCount++;
    localStorage.setItem('downloadCount', downloadCount);
    updateDownloadCount();
}

function updateDownloadCount() {
    animateNumber(totalDownloads, downloadCount);
}

function animateNumber(element, target) {
    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 20);
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
}

function createParticles() {
    const particles = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.width = Math.random() * 5 + 2 + 'px';
        particle.style.height = particle.style.width;
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = Math.random() * 10 + 10 + 's';
        particles.appendChild(particle);
    }
}

function showLoader() {
    loader.classList.add('show');
}

function hideLoader() {
    loader.classList.remove('show');
}

function showResult() {
    result.classList.add('show');
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideResult() {
    result.classList.remove('show');
}

function showError(message) {
    error.textContent = '❌ ' + message;
    error.classList.add('show');
    setTimeout(() => error.classList.remove('show'), 5000);
}

function showSuccess(message) {
    success.textContent = '✅ ' + message;
    success.classList.add('show');
    setTimeout(() => success.classList.remove('show'), 3000);
}

function hideMessages() {
    error.classList.remove('show');
    success.classList.remove('show');
}
