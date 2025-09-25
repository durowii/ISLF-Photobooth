class SlideshowManager {
    constructor() {
        this.slideshow = document.getElementById('slideshow');
        this.slideIndicators = document.getElementById('slideIndicators');
        this.prevBtn = document.getElementById('prevSlide');
        this.nextBtn = document.getElementById('nextSlide');
        
        this.slides = [];
        this.currentSlideIndex = 0;
        this.isAutoPlaying = true;
        this.autoPlayInterval = null;
        this.transitionDuration = 500; // milliseconds
        
        this.init();
    }

    init() {
        // Event listeners
        this.prevBtn.addEventListener('click', () => this.previousSlide());
        this.nextBtn.addEventListener('click', () => this.nextSlide());
        
        // Pause auto-play on hover
        this.slideshow.addEventListener('mouseenter', () => this.pauseAutoPlay());
        this.slideshow.addEventListener('mouseleave', () => this.resumeAutoPlay());
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                this.previousSlide();
            } else if (e.key === 'ArrowRight') {
                this.nextSlide();
            } else if (e.key === ' ') { // Spacebar to toggle auto-play
                e.preventDefault();
                this.toggleAutoPlay();
            }
        });
        
        // Initialize slideshow
        this.updateSlideshow();
    }

    updateSlideshow() {
        const images = window.adminManager ? window.adminManager.getImages() : [];
        
        // Clear existing slides
        this.clearSlides();
        
        if (images.length === 0) {
            this.showPlaceholder();
            return;
        }
        
        // Create slides from images
        this.slides = images;
        this.createSlides();
        this.createIndicators();
        
        // Start slideshow
        this.currentSlideIndex = 0;
        this.showSlide(0);
        this.startAutoPlay();
        
        console.log(`Slideshow updated with ${images.length} images`);
    }

    clearSlides() {
        this.slideshow.innerHTML = '';
        this.slideIndicators.innerHTML = '';
        this.stopAutoPlay();
    }

    showPlaceholder() {
        const placeholderSlide = document.createElement('div');
        placeholderSlide.className = 'slide active';
        placeholderSlide.innerHTML = `
            <div class="placeholder-slide">
                <i class="fas fa-images"></i>
                <h3>Welcome to PhotoBooth</h3>
                <p>Add images via Admin Panel to start slideshow</p>
            </div>
        `;
        
        this.slideshow.appendChild(placeholderSlide);
        
        // Single indicator for placeholder
        const indicator = document.createElement('div');
        indicator.className = 'indicator active';
        this.slideIndicators.appendChild(indicator);
        
        // Disable navigation buttons
        this.prevBtn.disabled = true;
        this.nextBtn.disabled = true;
    }

    createSlides() {
        this.slides.forEach((slideData, index) => {
            const slide = document.createElement('div');
            slide.className = 'slide';
            slide.setAttribute('data-slide-index', index);
            slide.setAttribute('data-duration', slideData.duration);
            
            if (slideData.type === 'video') {
                // Create video container with background color
                const videoContainer = document.createElement('div');
                videoContainer.className = 'video-slide-container';
                videoContainer.style.cssText = `
                    width: 100%;
                    height: 100%;
                    background: var(--color-olive);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
                
                // Create video element
                const video = document.createElement('video');
                video.src = slideData.url;
                video.autoplay = false;
                video.muted = false; // Enable audio
                video.loop = false; // Don't loop, play once
                video.controls = false;
                video.style.cssText = `
                    width: 100%;
                    height: auto;
                    max-height: 100%;
                    object-fit: contain;
                `;
                video.setAttribute('playsinline', 'true');
                video.setAttribute('webkit-playsinline', 'true');
                
                // Handle video events
                video.onerror = () => {
                    this.handleMediaError(slide, slideData.url, 'video');
                };
                
                video.onloadeddata = () => {
                    slide.classList.add('loaded');
                };
                
                // Handle video play state
                video.onplay = () => {
                    videoContainer.classList.add('playing');
                    console.log('Video started playing');
                };
                
                video.onpause = () => {
                    videoContainer.classList.remove('playing');
                };
                
                // Handle video end - automatically advance to next slide
                video.onended = () => {
                    videoContainer.classList.remove('playing');
                    console.log('Video ended, waiting 7 seconds before next slide');
                    
                    // Show completion indicator
                    videoContainer.style.background = 'var(--color-sage)';
                    
                    setTimeout(() => {
                        this.nextSlide();
                    }, 7000); // Wait 7 seconds after video ends
                };
                
                videoContainer.appendChild(video);
                slide.appendChild(videoContainer);
            } else {
                // Create image container with background color (same as video)
                const imageContainer = document.createElement('div');
                imageContainer.className = 'image-slide-container';
                imageContainer.style.cssText = `
                    width: 100%;
                    height: 100%;
                    background: var(--color-olive);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
                
                // Create image element (default)
                const img = document.createElement('img');
                img.src = slideData.url;
                img.alt = `Slide ${index + 1}`;
                img.loading = 'lazy';
                img.style.cssText = `
                    width: 100%;
                    height: auto;
                    max-height: 100%;
                    object-fit: contain;
                `;
                
                // Handle image load errors
                img.onerror = () => {
                    this.handleMediaError(slide, slideData.url, 'image');
                };
                
                // Handle successful load
                img.onload = () => {
                    slide.classList.add('loaded');
                };
                
                imageContainer.appendChild(img);
                slide.appendChild(imageContainer);
            }
            
            this.slideshow.appendChild(slide);
        });
        
        // Enable navigation buttons
        this.prevBtn.disabled = false;
        this.nextBtn.disabled = false;
    }

    createIndicators() {
        this.slideIndicators.innerHTML = '';
        
        this.slides.forEach((_, index) => {
            const indicator = document.createElement('div');
            indicator.className = 'indicator';
            indicator.setAttribute('data-slide-index', index);
            
            // Click handler for direct navigation
            indicator.addEventListener('click', () => {
                this.goToSlide(index);
            });
            
            this.slideIndicators.appendChild(indicator);
        });
    }

    showSlide(index, direction = 'next') {
        if (this.slides.length === 0) return;
        
        // Normalize index
        index = this.normalizeIndex(index);
        
        const slides = this.slideshow.querySelectorAll('.slide');
        const indicators = this.slideIndicators.querySelectorAll('.indicator');
        
        // Handle video playback for slides
        slides.forEach((slide, slideIndex) => {
            const video = slide.querySelector('video');
            const imageContainer = slide.querySelector('.image-slide-container');
            
            if (video) {
                if (slideIndex !== index) {
                    video.pause();
                    video.currentTime = 0;
                } else {
                    // Play video when slide becomes active
                    // Try to enable audio (user interaction may be required)
                    this.playVideoWithAudio(video);
                }
            }
            
            // Remove active classes from all containers
            slide.classList.remove('active');
            if (imageContainer) {
                imageContainer.classList.remove('active');
            }
        });
        
        // Remove active classes from indicators
        indicators.forEach(indicator => indicator.classList.remove('active'));
        
        // Add active classes
        if (slides[index]) {
            slides[index].classList.add('active');
            
            // Add active class to image containers for visual indicators
            const imageContainer = slides[index].querySelector('.image-slide-container');
            if (imageContainer) {
                imageContainer.classList.add('active');
            }
        }
        
        if (indicators[index]) {
            indicators[index].classList.add('active');
        }
        
        this.currentSlideIndex = index;
        
        // Handle auto-play timing - different for videos vs images
        const currentSlideData = this.slides[index];
        if (currentSlideData && currentSlideData.type === 'video') {
            // For videos, don't use auto-play timer - video will handle progression
            this.stopAutoPlay();
        } else {
            // For images, use normal auto-play timing
            if (this.isAutoPlaying) {
                this.resetAutoPlay();
            }
        }
        
        console.log(`Showing slide ${index + 1}/${this.slides.length}`);
    }

    nextSlide() {
        const nextIndex = this.currentSlideIndex + 1;
        this.showSlide(nextIndex, 'next');
    }

    previousSlide() {
        const prevIndex = this.currentSlideIndex - 1;
        this.showSlide(prevIndex, 'prev');
    }

    goToSlide(index) {
        if (index !== this.currentSlideIndex) {
            const direction = index > this.currentSlideIndex ? 'next' : 'prev';
            this.showSlide(index, direction);
        }
    }

    normalizeIndex(index) {
        if (this.slides.length === 0) return 0;
        
        if (index >= this.slides.length) {
            return 0; // Loop to first slide
        } else if (index < 0) {
            return this.slides.length - 1; // Loop to last slide
        }
        
        return index;
    }

    startAutoPlay() {
        if (this.slides.length <= 1 || !this.isAutoPlaying) return;
        
        this.stopAutoPlay(); // Clear any existing interval
        
        const currentSlide = this.slides[this.currentSlideIndex];
        const duration = currentSlide ? currentSlide.duration : 5000; // Default 5s
        
        this.autoPlayInterval = setTimeout(() => {
            this.nextSlide();
        }, duration);
        
        console.log(`Auto-play started: ${duration}ms`);
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearTimeout(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    resetAutoPlay() {
        if (this.isAutoPlaying) {
            this.stopAutoPlay();
            this.startAutoPlay();
        }
    }

    pauseAutoPlay() {
        this.stopAutoPlay();
    }

    resumeAutoPlay() {
        if (this.isAutoPlaying) {
            this.startAutoPlay();
        }
    }

    toggleAutoPlay() {
        this.isAutoPlaying = !this.isAutoPlaying;
        
        if (this.isAutoPlaying) {
            this.startAutoPlay();
            console.log('Auto-play enabled');
        } else {
            this.stopAutoPlay();
            console.log('Auto-play disabled');
        }
        
        // Visual feedback could be added here
        this.showAutoPlayStatus();
    }

    showAutoPlayStatus() {
        // Create temporary status indicator
        const statusEl = document.createElement('div');
        statusEl.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 25px;
            font-size: 1.1rem;
            z-index: 5000;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        `;
        
        statusEl.innerHTML = this.isAutoPlaying ? 
            '<i class="fas fa-play"></i> Auto-play ON' : 
            '<i class="fas fa-pause"></i> Auto-play OFF';
        
        document.body.appendChild(statusEl);
        
        // Remove after 2 seconds
        setTimeout(() => {
            document.body.removeChild(statusEl);
        }, 2000);
    }

    handleMediaError(slide, mediaUrl, mediaType) {
        console.error(`Failed to load slide ${mediaType}:`, mediaUrl);
        
        // Create error slide content
        slide.innerHTML = `
            <div class="slide-error">
                <img src="https://res.cloudinary.com/dvjc0ga0r/image/upload/v1758779433/ISLF_TEXT_LOGO_uzk8tv.png" alt="ISLF 2025" style="width: 200px; margin-bottom: 1rem; opacity: 0.6;">
                <i class="fas fa-exclamation-triangle"></i>
                <h4>${mediaType === 'video' ? 'Video' : 'Image'} Failed to Load</h4>
                <p>Unable to display ${mediaType} from:</p>
                <small>${this.truncateUrl(mediaUrl)}</small>
            </div>
        `;
        
        slide.classList.add('error');
        
        // Add error styles
        slide.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--color-light-gray);
            color: var(--color-medium-gray);
            text-align: center;
            padding: 2rem;
        `;
    }

    truncateUrl(url, maxLength = 50) {
        if (url.length <= maxLength) return url;
        
        const start = url.substring(0, maxLength - 10);
        const end = url.substring(url.length - 7);
        
        return `${start}...${end}`;
    }

    playVideoWithAudio(video) {
        // Reset video to beginning
        video.currentTime = 0;
        
        // Try to play with audio first
        video.muted = false;
        
        const playPromise = video.play();
        
        if (playPromise !== undefined) {
            playPromise.then(() => {
                console.log('Video playing with audio');
            }).catch(e => {
                console.log('Video autoplay with audio prevented:', e.message);
                
                // If audio autoplay fails, try muted
                video.muted = true;
                video.play().then(() => {
                    console.log('Video playing muted (audio blocked by browser)');
                    
                    // Show user they can click to enable audio
                    this.showAudioEnableHint(video);
                }).catch(e2 => {
                    console.log('All video autoplay failed:', e2.message);
                });
            });
        }
    }
    
    showAudioEnableHint(video) {
        const videoContainer = video.parentElement;
        
        // Create audio hint overlay
        const audioHint = document.createElement('div');
        audioHint.className = 'audio-hint';
        audioHint.innerHTML = `
            <i class="fas fa-volume-up"></i>
            <span>Click to enable audio</span>
        `;
        audioHint.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-size: 0.9rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            z-index: 10;
            animation: fadeIn 0.5s ease;
        `;
        
        // Click to enable audio
        audioHint.addEventListener('click', () => {
            video.muted = false;
            video.play();
            audioHint.remove();
        });
        
        videoContainer.appendChild(audioHint);
        
        // Auto-remove hint after 5 seconds
        setTimeout(() => {
            if (audioHint.parentElement) {
                audioHint.remove();
            }
        }, 5000);
    }

    // Get slideshow statistics
    getStats() {
        const totalImages = this.slides.length;
        const totalDuration = this.slides.reduce((sum, slide) => sum + slide.duration, 0);
        const averageDuration = totalImages > 0 ? totalDuration / totalImages : 0;
        
        return {
            totalImages,
            totalDuration: Math.round(totalDuration / 1000), // Convert to seconds
            averageDuration: Math.round(averageDuration / 1000), // Convert to seconds
            currentSlide: this.currentSlideIndex + 1,
            isAutoPlaying: this.isAutoPlaying
        };
    }

    // Manual slideshow control methods
    setAutoPlaySpeed(speedMultiplier = 1) {
        // Adjust all slide durations by multiplier
        this.slides.forEach(slide => {
            slide.duration = slide.duration / speedMultiplier;
        });
        
        // Reset current auto-play with new timing
        if (this.isAutoPlaying) {
            this.resetAutoPlay();
        }
    }

    // Export/Import slideshow state
    exportState() {
        return {
            slides: this.slides.map(slide => ({
                url: slide.url,
                duration: slide.duration,
                id: slide.id
            })),
            currentSlideIndex: this.currentSlideIndex,
            isAutoPlaying: this.isAutoPlaying
        };
    }

    importState(state) {
        if (!state || !Array.isArray(state.slides)) return false;
        
        try {
            this.slides = state.slides;
            this.currentSlideIndex = state.currentSlideIndex || 0;
            this.isAutoPlaying = state.isAutoPlaying !== undefined ? state.isAutoPlaying : true;
            
            // Recreate slideshow
            this.createSlides();
            this.createIndicators();
            this.showSlide(this.currentSlideIndex);
            
            if (this.isAutoPlaying) {
                this.startAutoPlay();
            }
            
            return true;
        } catch (error) {
            console.error('Failed to import slideshow state:', error);
            return false;
        }
    }

    // Cleanup method
    destroy() {
        this.stopAutoPlay();
        this.clearSlides();
        
        // Remove event listeners
        this.prevBtn.removeEventListener('click', this.previousSlide);
        this.nextBtn.removeEventListener('click', this.nextSlide);
    }
}

// Initialize slideshow manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.slideshowManager = new SlideshowManager();
});