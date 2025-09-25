class AdminManager {
    constructor() {
        this.adminPanel = document.getElementById('adminPanel');
        this.adminToggle = document.getElementById('adminToggle');
        this.closeAdmin = document.getElementById('closeAdmin');
        this.imageUrl = document.getElementById('imageUrl');
        this.mediaType = document.getElementById('mediaType');
        this.imageDuration = document.getElementById('imageDuration');
        this.addImageBtn = document.getElementById('addImage');
        this.imageList = document.getElementById('imageList');
        
        this.slideshowImages = JSON.parse(localStorage.getItem('photobooth_slideshow')) || this.getDefaultContent();
        
        this.init();
    }

    getDefaultContent() {
        // Default ISLF 2025 content
        const defaultContent = [
            {
                id: 'slide1_' + Date.now(),
                url: 'https://res.cloudinary.com/dvjc0ga0r/image/upload/v1758779483/Slide1_sb0lxr.jpg',
                type: 'image',
                duration: 8000,
                addedAt: new Date().toISOString()
            },
            {
                id: 'slide2_' + Date.now() + 1,
                url: 'https://res.cloudinary.com/dvjc0ga0r/image/upload/v1758779481/Slide2_xxlqwt.jpg',
                type: 'image', 
                duration: 8000,
                addedAt: new Date().toISOString()
            },
            {
                id: 'video1_' + Date.now() + 2,
                url: 'https://res.cloudinary.com/dvjc0ga0r/video/upload/v1758779702/ISLF_Teaser_mkq9go.mp4',
                type: 'video',
                duration: 20000, // Video duration + 7 seconds
                addedAt: new Date().toISOString()
            }
        ];
        
        // Save default content to localStorage
        localStorage.setItem('photobooth_slideshow', JSON.stringify(defaultContent));
        
        return defaultContent;
    }

    init() {
        // Event listeners
        this.adminToggle.addEventListener('click', () => this.openPanel());
        this.closeAdmin.addEventListener('click', () => this.closePanel());
        this.addImageBtn.addEventListener('click', () => this.addImage());
        
        // Enter key to add image
        this.imageUrl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.addImage();
            }
        });
        
        this.imageDuration.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.addImage();
            }
        });
        
        // Auto-adjust duration when media type changes
        this.mediaType.addEventListener('change', () => {
            if (this.mediaType.value === 'video') {
                this.imageDuration.value = '20'; // Default for videos (video length + 7 seconds)
                this.imageDuration.placeholder = 'Video + 7s pause (default: 20)';
            } else {
                this.imageDuration.value = '5'; // Default for images
                this.imageDuration.placeholder = 'Duration (seconds)';
            }
        });
        
        // Close panel on outside click
        this.adminPanel.addEventListener('click', (e) => {
            if (e.target === this.adminPanel) {
                this.closePanel();
            }
        });
        
        // Close panel on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.adminPanel.classList.contains('hidden')) {
                this.closePanel();
            }
        });
        
        // Initial update
        this.updateImageList();
    }

    openPanel() {
        this.adminPanel.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Focus on URL input
        setTimeout(() => {
            this.imageUrl.focus();
        }, 100);
        
        // Add fade-in animation
        requestAnimationFrame(() => {
            this.adminPanel.style.opacity = '1';
        });
    }

    closePanel() {
        this.adminPanel.style.opacity = '0';
        
        setTimeout(() => {
            this.adminPanel.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }, 300);
    }

    async addImage() {
        const url = this.imageUrl.value.trim();
        const type = this.mediaType.value;
        const duration = parseInt(this.imageDuration.value) || 5;
        
        if (!url) {
            alert('Please enter a media URL');
            this.imageUrl.focus();
            return;
        }
        
        // Validate URL format
        if (!this.isValidMediaUrl(url, type)) {
            const extensions = type === 'video' ? '.mp4, .webm, .mov' : '.jpg, .jpeg, .png, .gif, .webp';
            alert(`Please enter a valid ${type} URL (supported formats: ${extensions})`);
            this.imageUrl.focus();
            return;
        }
        
        // Check for duplicates
        if (this.slideshowImages.some(img => img.url === url)) {
            alert('This media URL is already in the slideshow');
            this.imageUrl.focus();
            return;
        }
        
        try {
            // Show loading state
            this.addImageBtn.disabled = true;
            this.addImageBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            
            // Test if media loads (skip for videos as they're harder to test)
            if (type === 'image') {
                const isValid = await this.testImageUrl(url);
                if (!isValid) {
                    alert('Failed to load image from this URL. Please check the URL and try again.');
                    return;
                }
            }
            
            // Create media object
            const mediaData = {
                id: Date.now().toString(),
                url: url,
                type: type,
                duration: duration * 1000, // Convert to milliseconds
                addedAt: new Date().toISOString()
            };
            
            // Add to slideshow images
            this.slideshowImages.push(mediaData);
            
            // Save to localStorage
            this.saveImages();
            
            // Update UI
            this.updateImageList();
            this.clearForm();
            
            // Update slideshow
            if (window.slideshowManager) {
                window.slideshowManager.updateSlideshow();
            }
            
            // Show success feedback
            this.showAddSuccess();
            
            console.log('Media added:', mediaData);
            
        } catch (error) {
            console.error('Failed to add image:', error);
            alert('Failed to add image. Please try again.');
        } finally {
            // Reset button state
            this.addImageBtn.disabled = false;
            this.addImageBtn.innerHTML = '<i class="fas fa-plus"></i> Add';
        }
    }

    isValidMediaUrl(url, type) {
        try {
            new URL(url); // Test if valid URL
            
            const lowerUrl = url.toLowerCase();
            
            // For Cloudinary, accept all media types
            if (lowerUrl.includes('cloudinary.com')) {
                return true;
            }
            
            // For Imgur, accept images only
            if (lowerUrl.includes('imgur.com') && type === 'image') {
                return true;
            }
            
            // Check file extensions
            if (type === 'video') {
                const videoExtensions = ['.mp4', '.webm', '.mov', '.avi'];
                return videoExtensions.some(ext => lowerUrl.includes(ext));
            } else {
                const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
                return imageExtensions.some(ext => lowerUrl.includes(ext));
            }
            
        } catch {
            return false;
        }
    }

    async testImageUrl(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            
            // Set timeout for slow loading images
            setTimeout(() => resolve(false), 10000); // 10 second timeout
            
            img.src = url;
        });
    }

    updateImageList() {
        this.imageList.innerHTML = '';
        
        if (this.slideshowImages.length === 0) {
            this.showEmptyImageList();
            return;
        }
        
        this.slideshowImages.forEach((image, index) => {
            this.createImageItem(image, index);
        });
    }

    createImageItem(mediaData, index) {
        const item = document.createElement('div');
        item.className = 'image-item';
        item.setAttribute('data-image-id', mediaData.id);
        
        const mediaPreview = mediaData.type === 'video' ? 
            `<video src="${mediaData.url}" alt="Slideshow video" muted style="width: 100%; height: 100%; object-fit: cover;"></video>` :
            `<img src="${mediaData.url}" alt="Slideshow image" loading="lazy">`;
        
        const mediaIcon = mediaData.type === 'video' ? 
            '<i class="fas fa-play-circle" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-size: 1.2rem;"></i>' : '';
        
        item.innerHTML = `
            <div class="image-preview" style="position: relative;">
                ${mediaPreview}
                ${mediaIcon}
            </div>
            <div class="image-info">
                <div class="image-url">${this.truncateUrl(mediaData.url)}</div>
                <div class="image-duration">
                    <i class="fas fa-${mediaData.type === 'video' ? 'video' : 'image'}"></i>
                    ${mediaData.duration / 1000}s ${mediaData.type}
                </div>
            </div>
            <div class="image-actions">
                <button class="move-btn move-up" title="Move up" ${index === 0 ? 'disabled' : ''}>
                    <i class="fas fa-chevron-up"></i>
                </button>
                <button class="move-btn move-down" title="Move down" ${index === this.slideshowImages.length - 1 ? 'disabled' : ''}>
                    <i class="fas fa-chevron-down"></i>
                </button>
                <button class="delete-btn" title="Delete ${mediaData.type}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners
        const moveUpBtn = item.querySelector('.move-up');
        const moveDownBtn = item.querySelector('.move-down');
        const deleteBtn = item.querySelector('.delete-btn');
        
        moveUpBtn.addEventListener('click', () => this.moveImage(imageData.id, 'up'));
        moveDownBtn.addEventListener('click', () => this.moveImage(imageData.id, 'down'));
        deleteBtn.addEventListener('click', () => this.deleteImage(imageData.id));
        
        this.imageList.appendChild(item);
    }

    showEmptyImageList() {
        const emptyState = document.createElement('div');
        emptyState.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 2rem;
            color: var(--color-medium-gray);
            text-align: center;
        `;
        
        emptyState.innerHTML = `
            <i class="fas fa-images" style="font-size: 2rem; opacity: 0.5; margin-bottom: 1rem;"></i>
            <p>No images added yet.<br>Add Imgur URLs to create your slideshow.</p>
        `;
        
        this.imageList.appendChild(emptyState);
    }

    moveImage(imageId, direction) {
        const currentIndex = this.slideshowImages.findIndex(img => img.id === imageId);
        
        if (currentIndex === -1) return;
        
        let newIndex;
        if (direction === 'up') {
            newIndex = currentIndex - 1;
        } else {
            newIndex = currentIndex + 1;
        }
        
        // Check bounds
        if (newIndex < 0 || newIndex >= this.slideshowImages.length) return;
        
        // Swap items
        [this.slideshowImages[currentIndex], this.slideshowImages[newIndex]] = 
        [this.slideshowImages[newIndex], this.slideshowImages[currentIndex]];
        
        // Save and update
        this.saveImages();
        this.updateImageList();
        
        // Update slideshow
        if (window.slideshowManager) {
            window.slideshowManager.updateSlideshow();
        }
    }

    deleteImage(imageId) {
        const image = this.slideshowImages.find(img => img.id === imageId);
        
        if (!image) return;
        
        const confirmMsg = `Are you sure you want to remove this image?\n\n${this.truncateUrl(image.url)}`;
        
        if (!confirm(confirmMsg)) return;
        
        // Remove image
        this.slideshowImages = this.slideshowImages.filter(img => img.id !== imageId);
        
        // Save and update
        this.saveImages();
        this.updateImageList();
        
        // Update slideshow
        if (window.slideshowManager) {
            window.slideshowManager.updateSlideshow();
        }
        
        console.log('Image deleted:', imageId);
    }

    clearForm() {
        this.imageUrl.value = '';
        this.mediaType.value = 'image';
        this.imageDuration.value = '5';
        this.imageUrl.focus();
    }

    saveImages() {
        try {
            localStorage.setItem('photobooth_slideshow', JSON.stringify(this.slideshowImages));
        } catch (error) {
            console.error('Failed to save slideshow images:', error);
            alert('Failed to save slideshow settings. Storage may be full.');
        }
    }

    showAddSuccess() {
        const originalText = this.addImageBtn.innerHTML;
        
        this.addImageBtn.innerHTML = '<i class="fas fa-check"></i> Added!';
        this.addImageBtn.style.background = 'var(--color-green)';
        
        setTimeout(() => {
            this.addImageBtn.innerHTML = originalText;
            this.addImageBtn.style.background = '';
        }, 2000);
    }

    truncateUrl(url, maxLength = 60) {
        if (url.length <= maxLength) return url;
        
        const start = url.substring(0, maxLength - 20);
        const end = url.substring(url.length - 17);
        
        return `${start}...${end}`;
    }

    getImages() {
        return this.slideshowImages;
    }

    // Import/Export functionality
    exportSettings() {
        const settings = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            slideshowImages: this.slideshowImages
        };
        
        const dataStr = JSON.stringify(settings, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `photobooth-slideshow-${new Date().toISOString().split('T')[0]}.json`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('Slideshow settings exported');
    }

    importSettings(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const settings = JSON.parse(e.target.result);
                
                if (!settings.slideshowImages || !Array.isArray(settings.slideshowImages)) {
                    throw new Error('Invalid file format');
                }
                
                // Confirm import
                const confirmMsg = `Import ${settings.slideshowImages.length} slideshow images?\n\nThis will replace your current slideshow.`;
                
                if (!confirm(confirmMsg)) return;
                
                // Import images
                this.slideshowImages = settings.slideshowImages;
                
                // Save and update
                this.saveImages();
                this.updateImageList();
                
                // Update slideshow
                if (window.slideshowManager) {
                    window.slideshowManager.updateSlideshow();
                }
                
                alert('Slideshow settings imported successfully!');
                
            } catch (error) {
                console.error('Failed to import settings:', error);
                alert('Failed to import settings. Please check the file format.');
            }
        };
        
        reader.readAsText(file);
    }
}

// Initialize admin manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminManager = new AdminManager();
});