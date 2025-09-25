class GalleryManager {
    constructor() {
        this.galleryContainer = document.getElementById('photoGallery');
        this.clearBtn = document.getElementById('clearGallery');
        this.modal = document.getElementById('photoModal');
        this.modalImage = document.getElementById('modalImage');
        this.downloadBtn = document.getElementById('downloadPhoto');
        this.closeModalBtn = document.getElementById('closeModal');
        
        this.currentPhotoData = null;
        
        this.init();
    }

    init() {
        // Event listeners
        this.clearBtn.addEventListener('click', () => this.clearAllPhotos());
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.downloadBtn.addEventListener('click', () => this.downloadCurrentPhoto());
        
        // Close modal on outside click
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
        
        // Close modal on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.modal.classList.contains('hidden')) {
                this.closeModal();
            }
        });
        
        // Initial gallery update
        this.updateGallery();
    }

    updateGallery() {
        const photos = window.cameraManager ? window.cameraManager.getPhotos() : [];
        
        // Clear existing thumbnails
        this.galleryContainer.innerHTML = '';
        
        if (photos.length === 0) {
            this.showEmptyState();
            return;
        }
        
        // Show photo count for large galleries
        if (photos.length > 50) {
            const countIndicator = document.createElement('div');
            countIndicator.style.cssText = `
                grid-column: 1 / -1;
                text-align: center;
                padding: 0.5rem;
                background: var(--color-light-gray);
                border-radius: 8px;
                color: var(--color-olive);
                font-weight: 500;
                margin-bottom: 0.5rem;
            `;
            countIndicator.textContent = `${photos.length} photos captured`;
            this.galleryContainer.appendChild(countIndicator);
        }
        
        // Create thumbnails for each photo (optimized for large galleries)
        photos.forEach((photo, index) => {
            this.createThumbnail(photo, index);
        });
        
        // Update clear button visibility
        this.clearBtn.style.display = photos.length > 0 ? 'flex' : 'none';
    }

    createThumbnail(photoData, index) {
        const thumbnail = document.createElement('div');
        thumbnail.className = 'photo-thumbnail';
        thumbnail.setAttribute('data-photo-id', photoData.id);
        
        const img = document.createElement('img');
        img.src = photoData.dataUrl;
        img.alt = `Photo ${index + 1}`;
        img.loading = 'lazy';
        
        // Add click handler to open modal
        thumbnail.addEventListener('click', () => {
            this.openModal(photoData);
        });
        
        // Add hover effect for preview
        thumbnail.title = `Click to view and download\nTaken: ${this.formatDateTime(photoData.timestamp)}`;
        
        thumbnail.appendChild(img);
        this.galleryContainer.appendChild(thumbnail);
        
        // Animate thumbnail appearance
        setTimeout(() => {
            thumbnail.style.opacity = '1';
            thumbnail.style.transform = 'scale(1)';
        }, index * 50); // Stagger animation
    }

    showEmptyState() {
        const emptyState = document.createElement('div');
        emptyState.className = 'gallery-empty-state';
        emptyState.innerHTML = `
            <i class="fas fa-camera" style="font-size: 2rem; color: var(--color-medium-gray); opacity: 0.5; margin-bottom: 0.5rem;"></i>
            <p style="color: var(--color-medium-gray); text-align: center; font-size: 0.9rem;">
                No photos yet.<br>Start taking pictures!
            </p>
        `;
        emptyState.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            grid-column: 1 / -1;
            padding: 2rem;
        `;
        
        this.galleryContainer.appendChild(emptyState);
        this.clearBtn.style.display = 'none';
    }

    openModal(photoData) {
        this.currentPhotoData = photoData;
        
        // Set image source
        this.modalImage.src = photoData.dataUrl;
        this.modalImage.alt = photoData.filename;
        
        // Update download button
        this.downloadBtn.setAttribute('data-filename', photoData.filename);
        
        // Show modal
        this.modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        // Add fade-in animation
        requestAnimationFrame(() => {
            this.modal.style.opacity = '1';
        });
    }

    closeModal() {
        this.modal.style.opacity = '0';
        
        setTimeout(() => {
            this.modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
            this.currentPhotoData = null;
        }, 300);
    }

    downloadCurrentPhoto() {
        if (!this.currentPhotoData) return;
        
        try {
            // Create download link
            const link = document.createElement('a');
            link.href = this.currentPhotoData.dataUrl;
            link.download = this.currentPhotoData.filename;
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Show success feedback
            this.showDownloadSuccess();
            
            console.log('Photo downloaded:', this.currentPhotoData.filename);
            
        } catch (error) {
            console.error('Failed to download photo:', error);
            alert('Failed to download photo. Please try again.');
        }
    }

    showDownloadSuccess() {
        const originalText = this.downloadBtn.innerHTML;
        
        this.downloadBtn.innerHTML = '<i class="fas fa-check"></i> Downloaded!';
        this.downloadBtn.style.background = 'var(--color-green)';
        
        setTimeout(() => {
            this.downloadBtn.innerHTML = originalText;
            this.downloadBtn.style.background = '';
        }, 2000);
    }

    clearAllPhotos() {
        if (!window.cameraManager) return;
        
        const photos = window.cameraManager.getPhotos();
        
        if (photos.length === 0) return;
        
        // Confirm deletion
        const confirmMsg = `Are you sure you want to delete all ${photos.length} photos?\n\nThis action cannot be undone.`;
        
        if (!confirm(confirmMsg)) return;
        
        try {
            // Clear photos from camera manager
            window.cameraManager.clearAllPhotos();
            
            // Update gallery display
            this.updateGallery();
            
            // Show success message
            this.showClearSuccess();
            
            console.log('All photos cleared');
            
        } catch (error) {
            console.error('Failed to clear photos:', error);
            alert('Failed to clear photos. Please try again.');
        }
    }

    showClearSuccess() {
        const originalText = this.clearBtn.innerHTML;
        
        this.clearBtn.innerHTML = '<i class="fas fa-check"></i> Cleared!';
        this.clearBtn.style.background = 'var(--color-green)';
        
        setTimeout(() => {
            this.clearBtn.innerHTML = originalText;
            this.clearBtn.style.background = '';
        }, 2000);
    }

    deletePhoto(photoId) {
        if (!window.cameraManager) return;
        
        try {
            // Remove photo from camera manager
            window.cameraManager.deletePhoto(photoId);
            
            // Update gallery display
            this.updateGallery();
            
            // Close modal if this photo was being viewed
            if (this.currentPhotoData && this.currentPhotoData.id === photoId) {
                this.closeModal();
            }
            
            console.log('Photo deleted:', photoId);
            
        } catch (error) {
            console.error('Failed to delete photo:', error);
            alert('Failed to delete photo. Please try again.');
        }
    }

    downloadAllPhotos() {
        if (!window.cameraManager) return;
        
        const photos = window.cameraManager.getPhotos();
        
        if (photos.length === 0) {
            alert('No photos to download.');
            return;
        }
        
        try {
            // Create and download zip file using JSZip (would need to include library)
            // For now, download photos one by one with delay
            
            let downloadCount = 0;
            const totalPhotos = photos.length;
            
            photos.forEach((photo, index) => {
                setTimeout(() => {
                    const link = document.createElement('a');
                    link.href = photo.dataUrl;
                    link.download = photo.filename;
                    
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    
                    downloadCount++;
                    
                    if (downloadCount === totalPhotos) {
                        alert(`Successfully downloaded ${totalPhotos} photos!`);
                    }
                    
                }, index * 500); // 500ms delay between downloads
            });
            
        } catch (error) {
            console.error('Failed to download all photos:', error);
            alert('Failed to download photos. Please try again.');
        }
    }

    formatDateTime(isoString) {
        const date = new Date(isoString);
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        return date.toLocaleDateString('en-US', options);
    }

    // Get photo statistics
    getStats() {
        const photos = window.cameraManager ? window.cameraManager.getPhotos() : [];
        
        if (photos.length === 0) {
            return {
                totalPhotos: 0,
                firstPhoto: null,
                lastPhoto: null,
                totalSize: 0
            };
        }
        
        const timestamps = photos.map(p => new Date(p.timestamp));
        const totalSize = photos.reduce((sum, photo) => {
            // Estimate size based on data URL length
            return sum + (photo.dataUrl.length * 0.75); // Base64 overhead
        }, 0);
        
        return {
            totalPhotos: photos.length,
            firstPhoto: Math.min(...timestamps),
            lastPhoto: Math.max(...timestamps),
            totalSize: this.formatBytes(totalSize)
        };
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize gallery manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.galleryManager = new GalleryManager();
});