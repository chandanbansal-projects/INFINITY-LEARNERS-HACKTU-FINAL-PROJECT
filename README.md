# Flood Safety Route Finder

A modern web application that helps users find the safest routes by avoiding flood-prone areas using elevation data and intelligent routing algorithms.

## Project Structure

```
Hacktu 7.0/
├── index.html          # Main HTML structure and layout
├── styles.css          # Premium dark theme styling
├── app.js              # Core application logic and algorithms
└── README.md           # This file
```

## Quick Start

1. **Open the application**: Simply double-click `index.html` or open it in your browser
2. **Or use a local server**: 
   ```bash
   # If you have Python installed:
   python -m http.server 8000
   # Then visit: http://localhost:8000
   ```

## Features

- **Interactive Map** - Leaflet.js with dark theme
- **Smart Geocoding** - Address search with auto-suggestions
- **Route Planning** - Click map or search addresses
- **Elevation Analysis** - Visualize terrain elevation along routes
- **Safety Scoring** - AI-powered flood risk assessment (0-100 score)
- **Responsive Design** - Works on all devices
- **Premium UI** - Modern dark theme with smooth animations

##  How to Use

### Method 1: Click on Map
1. Click to set start point (blue marker)
2. Click again for destination (green marker)  
3. Click "Find Safest Route"

### Method 2: Search Address
1. Type address in "Starting Point" field
2. Select from suggestions
3. Enter destination
4. Click "Find Safest Route"

### Method 3: Use Your Location
1. Click location button ()
2. Allow location access
3. Set destination and find route

## 🛠️ Technologies Used

- **HTML5** - Semantic structure
- **CSS3** - Modern styling with CSS variables
- **JavaScript ES6+** - Application logic
- **Leaflet.js** - Interactive maps
- **OSRM API** - Route calculation
- **Nominatim API** - Geocoding service
- **Geolocation API** - User location

## Safety Algorithm

The safety score considers:
- **Average Elevation** (higher = safer)
- **Elevation Variance** (stable routes preferred)
- **Route Length** (shorter when possible)

Formula:
```
Score = 60 (base) + min(30, avgElevation/3) - min(10, variance/10)
```

## Design Features

- Premium dark theme inspired by modern web apps
- Glassmorphism effects
- Smooth micro-animations
- Gradient color scheme (blue to purple)
- Custom markers with bounce animations
- Interactive toggles and controls

## File Details

### `index.html`
Main HTML file containing:
- Semantic HTML5 structure
- Meta tags for SEO
- Map container
- Input controls
- Route information panel
- External library imports (Leaflet, Google Fonts)

### `styles.css`
Complete styling including:
- CSS custom properties (design tokens)
- Dark theme color palette
- Glassmorphism effects
- Responsive grid layout
- Custom toggle switches
- Loading animations
- Media queries for mobile

### `app.js`
Core application logic:
- Map initialization with Leaflet
- Geocoding integration (Nominatim)
- Route calculation (OSRM API)
- Elevation data handling
- Safety score algorithm
- Marker management
- Event handlers
- UI state management

##  APIs Used

| API | Purpose | Rate Limit |
|-----|---------|------------|
| OSRM | Route calculation | Open usage |
| Nominatim | Geocoding | 1 req/sec |
| Geolocation | User location | Browser native |

##  Customization

### Change Map Style
Edit line 5 in `app.js`:
```javascript
L.tileLayer('https://your-tile-server/{z}/{x}/{y}.png', {
    // options
}).addTo(AppState.map);
```

### Modify Color Scheme
Edit CSS variables in `styles.css`:
```css
:root {
    --color-primary: hsl(210, 100%, 56%);
    --color-secondary: hsl(280, 85%, 65%);
    /* ... */
}
```

### Adjust Safety Algorithm
Modify `calculateSafetyScore()` function in `app.js`

## Deployment

### Option 1: GitHub Pages
1. Create a GitHub repository
2. Push these files
3. Enable GitHub Pages in settings
4. Access at: `https://username.github.io/repo-name`

### Option 2: Netlify/Vercel
1. Drag and drop folder to Netlify/Vercel
2. Get instant deployment

### Option 3: Local Server
```bash
# Using Python
python -m http.server 8000

# Using Node.js (if installed)
npx serve

# Using PHP
php -S localhost:8000
```

##  Browser Support

-  Chrome 90+
-  Firefox 88+
-  Safari 14+
-  Edge 90+

##  Known Limitations

- Elevation data is simulated (for production, integrate Open-Elevation API)
- Nominatim has 1 request/second rate limit
- Requires internet connection for map tiles and APIs

## Future Enhancements

- [ ] Real-time weather data integration
- [ ] Historical flood data overlay
- [ ] Multiple route alternatives
- [ ] Save favorite routes
- [ ] Share routes via URL
- [ ] Offline mode with cached maps
- [ ] Multi-modal routing (walk/bike/drive)

##  License

This project is open source and available for educational purposes.

##  Development

To contribute or modify:

1. Clone/download this repository
2. Open in VS Code: `code .`
3. Make changes to HTML/CSS/JS files
4. Test in browser
5. No build process required!

##  Credits

- Maps: [Leaflet.js](https://leafletjs.com/)
- Tiles: [CARTO](https://carto.com/)
- Routing: [OSRM](http://project-osrm.org/)
- Geocoding: [Nominatim](https://nominatim.org/)
- Fonts: [Google Fonts](https://fonts.google.com/)

---

**Made with for Hacktu 7.0**
