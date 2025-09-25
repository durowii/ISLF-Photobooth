class CameraManager {
    constructor() {
        this.video = document.getElementById('cameraPreview');
        this.canvas = document.getElementById('captureCanvas');
        this.captureBtn = document.getElementById('captureBtn');
        this.enableCameraBtn = document.getElementById('enableCamera');
        this.cameraStatus = document.getElementById('cameraStatus');
        this.photoCount = document.getElementById('photoCount');
        this.mirrorToggle = document.getElementById('mirrorToggle');
        this.timer3Btn = document.getElementById('timer3');
        this.timer5Btn = document.getElementById('timer5');
        this.timerOffBtn = document.getElementById('timerOff');
        
        this.stream = null;
        this.isInitialized = false;
        this.isMirrored = true; // Default to mirrored (more natural)
        this.timerDuration = 0; // 0 = off, 3 = 3 seconds, 5 = 5 seconds
        this.isCountingDown = false;
        this.photos = JSON.parse(localStorage.getItem('photobooth_photos')) || [];
        
        this.init();
    }

    init() {
        // Event listeners
        this.captureBtn.addEventListener('click', () => this.initiateCapture());
        this.enableCameraBtn.addEventListener('click', () => this.enableCamera());
        this.mirrorToggle.addEventListener('click', () => this.toggleMirror());
        this.timer3Btn.addEventListener('click', () => this.setTimer(3));
        this.timer5Btn.addEventListener('click', () => this.setTimer(5));
        this.timerOffBtn.addEventListener('click', () => this.setTimer(0));
        
        // Update photo count, mirror state, and timer
        this.updatePhotoCount();
        this.loadMirrorPreference();
        this.loadTimerPreference();
        
        // Try to auto-enable camera
        this.enableCamera();
    }

    async enableCamera() {
        try {
            this.showLoading(true);
            
            // First, try to get the highest resolution supported by the device
            let constraints = {
                video: {
                    width: { min: 640, ideal: 1920, max: 4096 },
                    height: { min: 480, ideal: 1080, max: 2160 },
                    facingMode: 'user'
                },
                audio: false
            };
            
            // Try to get camera capabilities for maximum resolution
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const videoDevices = devices.filter(device => device.kind === 'videoinput');
                
                if (videoDevices.length > 0) {
                    // Try to get the best front-facing camera
                    const frontCamera = videoDevices.find(device => 
                        device.label.toLowerCase().includes('front') || 
                        device.label.toLowerCase().includes('user')
                    ) || videoDevices[0];
                    
                    constraints.video.deviceId = { exact: frontCamera.deviceId };
                }
            } catch (e) {
                console.log('Could not enumerate devices, using default constraints');
            }
            
            // Request camera access with optimized constraints
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);

            // Set video source
            this.video.srcObject = this.stream;
            
            // Wait for video to load
            await new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    resolve();
                };
            });

            // Update UI
            this.cameraStatus.classList.add('hidden');
            this.video.style.display = 'block';
            this.isInitialized = true;
            
            // Log the actual resolution achieved
            const track = this.stream.getVideoTracks()[0];
            const settings = track.getSettings();
            console.log(`Camera enabled successfully at ${settings.width}x${settings.height}`);
            
        } catch (error) {
            console.error('Failed to access camera:', error);
            this.showCameraError(error);
        } finally {
            this.showLoading(false);
        }
    }

    initiateCapture() {
        if (!this.isInitialized || !this.stream) {
            alert('Camera is not available. Please enable camera access.');
            return;
        }

        if (this.isCountingDown) {
            return; // Prevent multiple countdowns
        }

        if (this.timerDuration === 0) {
            // No timer, capture immediately
            this.capturePhoto();
        } else {
            // Start countdown
            this.startCountdown();
        }
    }

    startCountdown() {
        this.isCountingDown = true;
        this.captureBtn.disabled = true;
        
        let timeLeft = this.timerDuration;
        
        // Create countdown overlay
        const countdown = document.createElement('div');
        countdown.className = 'countdown-overlay';
        countdown.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 8rem;
            font-weight: bold;
            color: var(--color-white);
            z-index: 15;
            border-radius: 10px;
        `;
        
        this.video.parentElement.appendChild(countdown);
        
        const updateCountdown = () => {
            if (timeLeft > 0) {
                countdown.textContent = timeLeft;
                countdown.style.color = timeLeft <= 1 ? 'var(--color-red)' : 'var(--color-white)';
                
                // Add scale animation
                countdown.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    countdown.style.transform = 'scale(1)';
                }, 200);
                
                timeLeft--;
                setTimeout(updateCountdown, 1000);
            } else {
                // Countdown finished, take photo
                countdown.textContent = '📸';
                countdown.style.color = 'var(--color-green)';
                countdown.style.fontSize = '6rem';
                
                setTimeout(() => {
                    this.capturePhoto();
                    countdown.remove();
                    this.isCountingDown = false;
                    this.captureBtn.disabled = false;
                }, 500);
            }
        };
        
        updateCountdown();
    }

    capturePhoto() {
        if (!this.isInitialized || !this.stream) {
            alert('Camera is not available. Please enable camera access.');
            return;
        }

        try {
            // Set canvas dimensions to match video
            const videoWidth = this.video.videoWidth;
            const videoHeight = this.video.videoHeight;
            
            this.canvas.width = videoWidth;
            this.canvas.height = videoHeight;
            
            // Draw current frame to canvas
            const ctx = this.canvas.getContext('2d');
            
            if (this.isMirrored) {
                // Flip the canvas horizontally to mirror the image
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(this.video, -videoWidth, 0, videoWidth, videoHeight);
                ctx.restore();
            } else {
                // Draw normally (non-mirrored)
                ctx.drawImage(this.video, 0, 0, videoWidth, videoHeight);
            }
            
            // Convert to blob and create photo data with maximum quality
            this.canvas.toBlob((blob) => {
                const photoData = {
                    id: Date.now().toString(),
                    timestamp: new Date().toISOString(),
                    dataUrl: this.canvas.toDataURL('image/jpeg', 0.95), // Maximum quality (0.95)
                    filename: this.generateFilename(),
                    resolution: `${videoWidth}x${videoHeight}` // Store actual resolution
                };
                
                // Add to photos array
                this.photos.unshift(photoData);
                
                // Save to localStorage
                this.savePhotos();
                
                // Update UI
                this.updatePhotoCount();
                
                // Trigger gallery update
                if (window.galleryManager) {
                    window.galleryManager.updateGallery();
                }
                
                // Visual feedback
                this.showCaptureEffect();
                
                console.log('Photo captured:', photoData.filename);
                
            }, 'image/jpeg', 0.8);
            
        } catch (error) {
            console.error('Failed to capture photo:', error);
            alert('Failed to capture photo. Please try again.');
        }
    }

    generateFilename() {
        const now = new Date();
        const dateStr = now.getFullYear() + '-' + 
                       String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                       String(now.getDate()).padStart(2, '0');
        const timeStr = String(now.getHours()).padStart(2, '0') + '-' + 
                       String(now.getMinutes()).padStart(2, '0') + '-' + 
                       String(now.getSeconds()).padStart(2, '0');
        
        return `photobooth_${dateStr}_${timeStr}.jpg`;
    }

    showCaptureEffect() {
        // Flash effect
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            opacity: 0.8;
            z-index: 9999;
            pointer-events: none;
        `;
        
        document.body.appendChild(flash);
        
        // Animate flash
        setTimeout(() => {
            flash.style.transition = 'opacity 0.3s ease';
            flash.style.opacity = '0';
            
            setTimeout(() => {
                document.body.removeChild(flash);
            }, 300);
        }, 100);
        
        // Button animation
        this.captureBtn.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.captureBtn.style.transform = 'scale(1)';
        }, 150);
    }

    showCameraError(error) {
        this.cameraStatus.classList.remove('hidden');
        this.video.style.display = 'none';
        
        const statusText = this.cameraStatus.querySelector('p');
        
        if (error.name === 'NotAllowedError') {
            statusText.textContent = 'Camera access denied. Please allow camera permission.';
        } else if (error.name === 'NotFoundError') {
            statusText.textContent = 'No camera found on this device.';
        } else if (error.name === 'NotSupportedError') {
            statusText.textContent = 'Camera not supported in this browser.';
        } else {
            statusText.textContent = 'Failed to access camera. Please try again.';
        }
    }

    updatePhotoCount() {
        this.photoCount.textContent = this.photos.length;
    }

    savePhotos() {
        try {
            localStorage.setItem('photobooth_photos', JSON.stringify(this.photos));
        } catch (error) {
            console.error('Failed to save photos to localStorage:', error);
            
            // If storage is full, show user-friendly message instead of auto-limiting
            if (error.name === 'QuotaExceededError') {
                alert('Browser storage is full. Please download and clear some photos to continue capturing new ones.');
                console.log('Storage quota exceeded. Photos saved:', this.photos.length);
            }
        }
    }

    getPhotos() {
        return this.photos;
    }

    deletePhoto(photoId) {
        this.photos = this.photos.filter(photo => photo.id !== photoId);
        this.savePhotos();
        this.updatePhotoCount();
    }

    clearAllPhotos() {
        this.photos = [];
        this.savePhotos();
        this.updatePhotoCount();
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.isInitialized = false;
            this.video.srcObject = null;
            this.cameraStatus.classList.remove('hidden');
            this.video.style.display = 'none';
        }
    }

    toggleMirror() {
        this.isMirrored = !this.isMirrored;
        this.updateMirrorToggle();
        this.updateVideoMirror();
        
        // Save preference to localStorage
        localStorage.setItem('photobooth_mirror_enabled', this.isMirrored.toString());
        
        console.log('Camera mirror:', this.isMirrored ? 'enabled' : 'disabled');
    }

    updateMirrorToggle() {
        if (this.isMirrored) {
            this.mirrorToggle.classList.add('active');
            this.mirrorToggle.title = 'Disable camera mirror';
        } else {
            this.mirrorToggle.classList.remove('active');
            this.mirrorToggle.title = 'Enable camera mirror';
        }
    }

    updateVideoMirror() {
        if (this.isMirrored) {
            this.video.style.transform = 'scaleX(-1)';
        } else {
            this.video.style.transform = 'scaleX(1)';
        }
    }

    // Load mirror preference from localStorage
    loadMirrorPreference() {
        const saved = localStorage.getItem('photobooth_mirror_enabled');
        if (saved !== null) {
            this.isMirrored = saved === 'true';
        }
        this.updateMirrorToggle();
        this.updateVideoMirror();
    }

    setTimer(duration) {
        this.timerDuration = duration;
        this.updateTimerButtons();
        
        // Save preference
        localStorage.setItem('photobooth_timer_duration', duration.toString());
        
        console.log('Timer set to:', duration === 0 ? 'OFF' : `${duration} seconds`);
    }

    updateTimerButtons() {
        // Remove active class from all buttons
        this.timer3Btn.classList.remove('active');
        this.timer5Btn.classList.remove('active');
        this.timerOffBtn.classList.remove('active');
        
        // Add active class to current selection
        switch(this.timerDuration) {
            case 3:
                this.timer3Btn.classList.add('active');
                break;
            case 5:
                this.timer5Btn.classList.add('active');
                break;
            case 0:
            default:
                this.timerOffBtn.classList.add('active');
                break;
        }
    }

    loadTimerPreference() {
        const saved = localStorage.getItem('photobooth_timer_duration');
        if (saved !== null) {
            this.timerDuration = parseInt(saved) || 0;
        }
        this.updateTimerButtons();
    }

    // Check if browser supports camera
    static isSupported() {
        return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }
}

// Initialize camera manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (CameraManager.isSupported()) {
        window.cameraManager = new CameraManager();
    } else {
        console.error('Camera is not supported in this browser');
        
        // Show error message
        const cameraStatus = document.getElementById('cameraStatus');
        const statusText = cameraStatus.querySelector('p');
        const enableBtn = cameraStatus.querySelector('button');
        
        statusText.textContent = 'Camera not supported in this browser';
        enableBtn.style.display = 'none';
    }
});