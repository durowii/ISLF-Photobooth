# 🔥 ISLF 2025 PhotoBooth

A beautiful, feature-rich photobooth web application designed specifically for ISLF 2025 with camera functionality and dynamic slideshow management. Optimized for 16:9 displays and perfect for events, conferences, and gatherings.

## 🎯 Features

### ✨ Currently Implemented

#### 📷 Camera & Photo Capture
- **Live camera preview** with WebRTC support
- **Mirror mode** enabled by default (like a real mirror)
- **Toggle mirror button** to switch between mirrored/normal view
- **Photo timer options**: Instant, 3-second, or 5-second countdown
- **Visual countdown display** with large numbers and camera emoji
- **Maximum resolution photo capture** (up to 4K if supported by device)
- **Instant download** with auto-generated filenames
- **Photo gallery** with thumbnail grid display
- **Modal preview** for full-size photo viewing
- **Local storage** persistence for captured photos and settings
- **Unlimited photo storage** (no automatic cleanup or limits)

#### 🖼️ Dynamic Slideshow
- **Admin panel** for managing slideshow images and videos
- **Cloudinary and Imgur URL support** for easy media management  
- **Advanced video support** with audio and proper aspect ratio
- **Smart video handling**: Videos play once, then auto-advance after 7 seconds
- **Audio support** with click-to-enable for browsers that block autoplay
- **Consistent aspect ratio preservation** for both images and videos
- **Colored background fill** (olive green) for all media types
- **No cropping or distortion** - all content displays in original proportions
- **Custom duration** settings per media item (images: 1-60s, videos: auto)
- **Smooth transitions** with fade effects
- **Auto-play functionality** with pause on hover
- **Manual navigation** with arrow keys and buttons
- **Reorder media** with up/down controls
- **Visual indicators** showing current slide
- **Pre-loaded ISLF 2025 content** ready to display

#### 🎨 Modern UI/UX
- **Beautiful color scheme** using your specified palette:
  - Olive: #817c31
  - Sage: #bab177  
  - White: #ffffff
  - Red: #ee1d14
  - Green: #5bb72f
  - Yellow: #fabf05
  - Dark Red: #c21414
  - Orange: #d88543
- **Responsive design** for desktop and mobile
- **Smooth animations** and transitions
- **Loading states** and error handling
- **Accessibility features** with proper ARIA labels

#### 🔧 Admin Management
- **Easy image management** via admin panel
- **URL validation** for image links
- **Image preview** in management interface
- **Drag-and-drop reordering** (via buttons)
- **Delete confirmation** dialogs
- **Import/Export** slideshow configurations

### 📱 User Interface Layout (16:9 Optimized)

```
┌─────────────────────────────────────────────────────┐
│              ISLF 2025 LOGO + ADMIN                │
├─────────────────────┬───────────────────────────────┤
│   CAMERA PREVIEW    │                               │
│    (16:9 ratio)     │       SLIDESHOW               │
│                     │                               │
├─────────────────────┤                               │
│  PHOTO THUMBNAILS   │                               │
│  (Click to download)│                               │
└─────────────────────┴───────────────────────────────┘
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser with camera support
- HTTPS connection (required for camera access)
- Imgur account (for hosting slideshow images)

### Installation
1. Download or clone the project files
2. Serve the files via HTTP/HTTPS (camera requires secure context)
3. Open `index.html` in your web browser
4. Allow camera permissions when prompted

### Quick Start
1. **Enable Camera**: Click "Enable Camera" to start photo capture
2. **Take Photos**: Click the camera button to capture images
3. **View Photos**: Click thumbnails to preview and download
4. **Add Slideshow Images**: Click "Admin" → Add Imgur URLs
5. **Manage Content**: Use admin panel to reorder/delete images

## 📋 Detailed Usage Guide

### Camera Functionality
- **Capture Photos**: Large camera button in preview area
- **Timer Options**: Choose OFF, 3s, or 5s countdown timer
- **Mirror Toggle**: Click mirror button to flip camera view
- **Countdown Display**: Large visual countdown before photo capture
- **View Gallery**: Thumbnails appear below camera
- **Download Photos**: Click thumbnail → Download button
- **Clear All**: Remove all captured photos with confirmation

### Slideshow Management
1. Click **Admin** button in header
2. Select **media type** (Image or Video)
3. Enter **Cloudinary, Imgur, or direct URLs** in the input field
4. Set **display duration** (default: 5s for images, 20s for videos)
5. Click **Add** to include in slideshow
6. Use **up/down arrows** to reorder media
7. Click **trash icon** to remove media items
8. **Pre-loaded content** includes ISLF slides and teaser video

### Media Display Behavior
- **Images and videos maintain aspect ratio** with colored background fill
- **No cropping or stretching** - original proportions preserved
- **Olive green background** fills unused space for consistent branding
- **Videos**: Audio enabled by default, auto-advance after completion + 7s
- **Images**: Display for set duration with visual progress indicator
- **Click audio icon** if video is muted by browser

### Timer Functionality
- **OFF**: Instant photo capture (default)
- **3s**: 3-second countdown with visual display
- **5s**: 5-second countdown with visual display
- **Visual countdown**: Large numbers with scale animation
- **Camera emoji**: Shows when photo is taken
- **Settings saved**: Timer preference remembered across sessions

### Keyboard Shortcuts
- **Arrow Left/Right**: Navigate slideshow manually
- **Spacebar**: Toggle slideshow auto-play
- **Escape**: Close modal dialogs

### Mobile Support
- Touch-friendly interface
- Responsive layout adapts to screen size
- Front camera access on mobile devices
- Gesture support for slideshow navigation

## 🛠️ Technical Implementation

### Architecture
- **Modular JavaScript** with separate managers for each feature
- **Event-driven** communication between components
- **Local Storage** for data persistence
- **Progressive enhancement** with graceful degradation

### File Structure
```
├── index.html              # Main application page
├── css/
│   └── style.css          # Complete styling with color scheme
├── js/
│   ├── main.js            # Application controller & initialization
│   ├── camera.js          # Camera management & photo capture
│   ├── gallery.js         # Photo gallery & modal functionality
│   ├── admin.js           # Admin panel & image management
│   └── slideshow.js       # Slideshow display & controls
└── README.md              # This documentation
```

### Browser Compatibility
- **Chrome 60+**: Full support
- **Firefox 55+**: Full support  
- **Safari 11+**: Full support
- **Edge 79+**: Full support
- **Mobile Safari/Chrome**: Camera support varies

### Storage Management
- **Photos**: Stored as base64 in localStorage
- **Slideshow**: URLs and settings in localStorage
- **No limits**: Unlimited photo storage (no automatic cleanup)
- **Manual control**: Users decide when to clear photos
- **Export/Import**: JSON backup functionality

## 🎛️ Configuration Options

### Default Settings
```javascript
{
  autoPlayEnabled: true,      // Slideshow auto-advance
  cameraResolution: 'hd',     // 1280x720 preferred
  photoQuality: 0.8,          // JPEG compression (0.1-1.0)
  welcomeShown: false         // First-time welcome message
}
```

### Slideshow Timing
- **Minimum Duration**: 1 second per image
- **Maximum Duration**: 60 seconds per image  
- **Default Duration**: 5 seconds per image
- **Transition Time**: 500ms fade effect

## 🔍 Troubleshooting

### Camera Issues
- **"Camera not accessible"**: Allow browser permissions
- **"No camera found"**: Check device camera availability
- **"Camera not supported"**: Use HTTPS or modern browser
- **Black screen**: Try refreshing page or different browser

### Camera Resolution
- **Automatic detection**: Uses highest resolution supported by device
- **4K support**: Up to 3840x2160 if camera supports it
- **Quality optimization**: 95% JPEG quality for maximum detail
- **Device compatibility**: Falls back to lower resolutions gracefully

### Slideshow Issues  
- **Images not loading**: Verify Imgur URLs are correct
- **Slow loading**: Check internet connection
- **Images not displaying**: Ensure URLs are direct image links

### Storage Issues
- **Storage full message**: Download and manually clear photos to continue
- **Settings lost**: Check if cookies/storage are enabled
- **Performance with many photos**: Browser handles hundreds of photos efficiently

### Mobile Issues
- **Camera permission denied**: Check browser settings
- **Layout issues**: Rotate to landscape mode
- **Touch not working**: Ensure modern mobile browser

## 🔧 Debug Console Commands

Open browser console and use these commands:

```javascript
// Export all data as backup
exportData()

// Clear all stored data  
clearData()

// Show debug information
debugInfo()

// Access individual managers
window.cameraManager
window.galleryManager
window.adminManager
window.slideshowManager
```

## 🔒 Privacy & Security

### Data Storage
- **All data stored locally** in browser (localStorage)
- **No server communication** for photos or settings
- **Photos never uploaded** automatically anywhere
- **User controls all data** export/import/deletion

### Camera Access
- **Permission-based** camera access only
- **No recording** - only still photo capture
- **Local processing** - no cloud services involved
- **User can revoke** permissions at any time

## 🚫 Limitations (Static Website)

### What's NOT Possible
- ❌ **Automatic Google Drive upload** (requires server-side authentication)
- ❌ **Dynamic Google Drive slideshow** (needs server-side API calls)
- ❌ **Automatic file system saving** (browser security restrictions)
- ❌ **Server-side photo processing** (client-side only)
- ❌ **User authentication** (no backend database)
- ❌ **Real-time sync** between multiple devices

### Alternative Solutions Implemented
- ✅ **Manual photo download** with one-click process
- ✅ **Imgur URL slideshow** for easy image management
- ✅ **Local storage persistence** across browser sessions
- ✅ **Export/Import functionality** for data backup
- ✅ **Client-side photo processing** and optimization

## 🎯 Recommended Next Steps

### Immediate Enhancements
1. **Add sample slideshow images** to demo the functionality
2. **Create image upload interface** for local images (if needed)
3. **Add photo effects/filters** using CSS filters or Canvas API
4. **Implement photo sharing** via Web Share API

### Future Server-Side Features
1. **Google Drive integration** with OAuth authentication
2. **Real-time photo sync** across multiple devices
3. **User accounts** and session management
4. **Analytics dashboard** for photo booth usage
5. **Automatic slideshow updates** from cloud storage

### Performance Optimizations
1. **Image compression** for better storage efficiency
2. **Lazy loading** for large photo galleries  
3. **Service Worker** for offline functionality
4. **WebP format** support for modern browsers

## 📞 Support & Contribution

### Getting Help
- Check browser console for error messages
- Verify camera permissions in browser settings
- Ensure HTTPS connection for camera functionality
- Test with different image URLs for slideshow

### Contributing
- Follow existing code structure and commenting style
- Test across multiple browsers and devices
- Maintain responsive design principles
- Document any new features or changes

---

## 🎉 Enjoy Your PhotoBooth!

This modern photobooth app provides a complete solution for capturing memories and displaying dynamic content. The beautiful interface and smooth functionality make it perfect for any event or gathering.

**Happy photographing! 📸✨**