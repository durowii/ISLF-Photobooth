// Main application controller
class PhotoboothApp {
    constructor() {
        this.version = '1.0.0';
        this.initialized = false;
        
        this.init();
    }

    init() {
        // Wait for all managers to be initialized
        if (this.checkManagersReady()) {
            this.setupApp();
        } else {
            // Retry in 100ms
            setTimeout(() => this.init(), 100);
        }
    }

    checkManagersReady() {
        return window.cameraManager && 
               window.galleryManager && 
               window.adminManager && 
               window.slideshowManager;
    }

    setupApp() {
        console.log(`PhotoBooth App v${this.version} initialized`);
        
        // Set up cross-component communication
        this.setupEventListeners();
        
        // Initialize data persistence
        this.initializeStorage();
        
        // Perform initial updates
        this.performInitialUpdates();
        
        // Setup periodic tasks
        this.setupPeriodicTasks();
        
        // Mark as initialized
        this.initialized = true;
        
        // Show welcome message (only on first visit)
        this.showWelcomeMessage();
    }

    setupEventListeners() {
        // Global error handling
        window.addEventListener('error', (e) => {
            console.error('Global error:', e.error);
            this.handleError(e.error);
        });

        // Handle visibility changes (pause/resume slideshow)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                window.slideshowManager.pauseAutoPlay();
            } else {
                window.slideshowManager.resumeAutoPlay();
            }
        });

        // Handle window resize
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Handle beforeunload (cleanup)
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });

        // Custom events for cross-component communication
        document.addEventListener('photoCaptured', (e) => {
            this.handlePhotoCaptured(e.detail);
        });

        document.addEventListener('slideshowUpdated', (e) => {
            this.handleSlideshowUpdated(e.detail);
        });
    }

    initializeStorage() {
        // Initialize localStorage with default values if needed
        if (!localStorage.getItem('photobooth_photos')) {
            localStorage.setItem('photobooth_photos', '[]');
        }

        if (!localStorage.getItem('photobooth_slideshow')) {
            localStorage.setItem('photobooth_slideshow', '[]');
        }

        if (!localStorage.getItem('photobooth_settings')) {
            const defaultSettings = {
                version: this.version,
                autoPlayEnabled: true,
                cameraResolution: 'ultra-hd',
                photoQuality: 0.95,
                welcomeShown: false
            };
            localStorage.setItem('photobooth_settings', JSON.stringify(defaultSettings));
        }

        console.log('Storage initialized');
    }

    performInitialUpdates() {
        // Update gallery with existing photos
        if (window.galleryManager) {
            window.galleryManager.updateGallery();
        }

        // Update slideshow with existing images
        if (window.slideshowManager) {
            window.slideshowManager.updateSlideshow();
        }
    }

    setupPeriodicTasks() {
        // No automatic cleanup - unlimited photo storage
        
        // Save app state every minute
        setInterval(() => {
            this.saveAppState();
        }, 60 * 1000);
    }

    handlePhotoCaptured(photoData) {
        console.log('Photo captured event received:', photoData);
        
        // Could trigger additional actions here
        // For example: analytics, notifications, etc.
    }

    handleSlideshowUpdated(updateInfo) {
        console.log('Slideshow updated event received:', updateInfo);
        
        // Could trigger additional actions here
    }

    handleResize() {
        // Responsive adjustments could be handled here
        console.log('Window resized');
    }

    handleError(error) {
        // Global error handling
        console.error('Application error:', error);
        
        // Could show user-friendly error messages
        // or send error reports to analytics
    }

    cleanupOldData() {
        // No automatic cleanup - unlimited photo storage
        // Photos are only removed when user manually clears them
        console.log('Photo cleanup disabled - unlimited storage enabled');
    }

    saveAppState() {
        try {
            const appState = {
                version: this.version,
                timestamp: new Date().toISOString(),
                stats: this.getAppStats()
            };
            
            sessionStorage.setItem('photobooth_state', JSON.stringify(appState));
        } catch (error) {
            console.error('Error saving app state:', error);
        }
    }

    getAppStats() {
        const cameraStats = window.cameraManager ? {
            totalPhotos: window.cameraManager.getPhotos().length,
            isInitialized: window.cameraManager.isInitialized
        } : {};

        const galleryStats = window.galleryManager ? 
            window.galleryManager.getStats() : {};

        const slideshowStats = window.slideshowManager ? 
            window.slideshowManager.getStats() : {};

        return {
            camera: cameraStats,
            gallery: galleryStats,
            slideshow: slideshowStats,
            storage: this.getStorageStats()
        };
    }

    getStorageStats() {
        try {
            const photos = localStorage.getItem('photobooth_photos') || '[]';
            const slideshow = localStorage.getItem('photobooth_slideshow') || '[]';
            const settings = localStorage.getItem('photobooth_settings') || '{}';
            
            return {
                photosSize: new Blob([photos]).size,
                slideshowSize: new Blob([slideshow]).size,
                settingsSize: new Blob([settings]).size,
                totalSize: new Blob([photos, slideshow, settings]).size
            };
        } catch (error) {
            return { error: 'Unable to calculate storage stats' };
        }
    }

    showWelcomeMessage() {
        const settings = JSON.parse(localStorage.getItem('photobooth_settings') || '{}');
        
        if (!settings.welcomeShown) {
            setTimeout(() => {
                this.displayWelcome();
                
                // Mark welcome as shown
                settings.welcomeShown = true;
                localStorage.setItem('photobooth_settings', JSON.stringify(settings));
            }, 1000);
        }
    }

    displayWelcome() {
        const welcomeModal = document.createElement('div');
        welcomeModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 6000;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(5px);
        `;
        
        welcomeModal.innerHTML = `
            <div style="
                background: white;
                border-radius: 15px;
                padding: 2rem;
                max-width: 500px;
                text-align: center;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            ">
                <div style="text-align: center; margin-bottom: 1rem;">
                    <img src="https://res.cloudinary.com/dvjc0ga0r/image/upload/v1758779433/ISLF_TEXT_LOGO_uzk8tv.png" alt="ISLF 2025" style="height: 60px; margin-bottom: 0.5rem;">
                    <h2 style="color: var(--color-olive); margin: 0;">Welcome to ISLF 2025 Photobooth!</h2>
                </div>
                <p style="margin-bottom: 1.5rem; color: var(--color-dark);">
                    Take amazing photos and enjoy the ISLF 2025 slideshow.<br>
                    Your slideshow is ready with teaser content. Click <strong>Admin</strong> to add more media.
                </p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button id="welcomeAdmin" style="
                        background: var(--color-red);
                        color: white;
                        border: none;
                        padding: 0.7rem 1.5rem;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 500;
                    ">Open Admin</button>
                    <button id="welcomeClose" style="
                        background: var(--color-sage);
                        color: white;
                        border: none;
                        padding: 0.7rem 1.5rem;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 500;
                    ">Start Taking Photos</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(welcomeModal);
        
        // Event handlers
        document.getElementById('welcomeAdmin').addEventListener('click', () => {
            document.body.removeChild(welcomeModal);
            window.adminManager.openPanel();
        });
        
        document.getElementById('welcomeClose').addEventListener('click', () => {
            document.body.removeChild(welcomeModal);
        });
        
        // Close on outside click
        welcomeModal.addEventListener('click', (e) => {
            if (e.target === welcomeModal) {
                document.body.removeChild(welcomeModal);
            }
        });
    }

    // Utility methods for external access
    exportAllData() {
        const exportData = {
            version: this.version,
            exportDate: new Date().toISOString(),
            photos: JSON.parse(localStorage.getItem('photobooth_photos') || '[]'),
            slideshow: JSON.parse(localStorage.getItem('photobooth_slideshow') || '[]'),
            settings: JSON.parse(localStorage.getItem('photobooth_settings') || '{}'),
            stats: this.getAppStats()
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `photobooth-backup-${new Date().toISOString().split('T')[0]}.json`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('All data exported');
    }

    clearAllData() {
        const confirmMsg = 'Are you sure you want to clear ALL data?\n\n' +
                          '• All captured photos\n' +
                          '• All slideshow images\n' +
                          '• All settings\n\n' +
                          'This action cannot be undone!';
        
        if (!confirm(confirmMsg)) return;
        
        try {
            // Clear localStorage
            localStorage.removeItem('photobooth_photos');
            localStorage.removeItem('photobooth_slideshow');
            localStorage.removeItem('photobooth_settings');
            
            // Clear sessionStorage
            sessionStorage.removeItem('photobooth_state');
            
            // Refresh the page to reset everything
            location.reload();
            
        } catch (error) {
            console.error('Error clearing data:', error);
            alert('Failed to clear all data. Please try again.');
        }
    }

    cleanup() {
        // Perform cleanup tasks before page unload
        if (window.cameraManager) {
            window.cameraManager.stopCamera();
        }
        
        if (window.slideshowManager) {
            window.slideshowManager.stopAutoPlay();
        }
        
        console.log('App cleanup completed');
    }

    // Debug methods (available in console)
    getDebugInfo() {
        return {
            version: this.version,
            initialized: this.initialized,
            managers: {
                camera: !!window.cameraManager,
                gallery: !!window.galleryManager,
                admin: !!window.adminManager,
                slideshow: !!window.slideshowManager
            },
            stats: this.getAppStats()
        };
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.photoboothApp = new PhotoboothApp();
});

// Make some methods globally available for console debugging
window.exportData = () => window.photoboothApp?.exportAllData();
window.clearData = () => window.photoboothApp?.clearAllData();
window.debugInfo = () => window.photoboothApp?.getDebugInfo();

// Console welcome message
console.log(`
🎥 PhotoBooth App Loaded!
=======================
Available debug commands:
• exportData() - Export all data
• clearData() - Clear all data  
• debugInfo() - Show debug information

Managers available:
• window.cameraManager
• window.galleryManager  
• window.adminManager
• window.slideshowManager
• window.photoboothApp
`);