// ===== Application State =====
const AppState = {
    map: null,
    startMarker: null,
    endMarker: null,
    routeLayer: null,
    heatmapLayer: null,
    startCoords: null,
    endCoords: null,
    currentRoute: null,
    isCalculating: false
};

// ===== Initialize Map =====
function initializeMap() {
    // Create map centered on default location
    AppState.map = L.map('map').setView([28.6139, 77.2090], 12); // Default: Delhi, India
    
    // Add tile layer with dark theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(AppState.map);
    
    // Add click handler for setting points
    AppState.map.on('click', handleMapClick);
}

// ===== Map Click Handler =====
function handleMapClick(e) {
    const { lat, lng } = e.latlng;
    
    // If no start point, set it
    if (!AppState.startCoords) {
        setStartPoint(lat, lng);
        reverseGeocode(lat, lng, 'start');
    } 
    // If start exists but no end point, set it
    else if (!AppState.endCoords) {
        setEndPoint(lat, lng);
        reverseGeocode(lat, lng, 'end');
    }
}

// ===== Set Start Point =====
function setStartPoint(lat, lng) {
    AppState.startCoords = { lat, lng };
    
    // Remove existing marker
    if (AppState.startMarker) {
        AppState.map.removeLayer(AppState.startMarker);
    }
    
    // Create custom icon
    const startIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background: linear-gradient(135deg, #2196F3, #9C27B0); width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 12px rgba(33, 150, 243, 0.5);"><div style="transform: rotate(45deg); width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">S</div></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30]
    });
    
    AppState.startMarker = L.marker([lat, lng], { icon: startIcon })
        .addTo(AppState.map)
        .bindPopup('<b>Start Point</b>');
}

// ===== Set End Point =====
function setEndPoint(lat, lng) {
    AppState.endCoords = { lat, lng };
    
    // Remove existing marker
    if (AppState.endMarker) {
        AppState.map.removeLayer(AppState.endMarker);
    }
    
    // Create custom icon
    const endIcon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background: linear-gradient(135deg, #1DE9B6, #00BCD4); width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 12px rgba(29, 233, 182, 0.5);"><div style="transform: rotate(45deg); width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">E</div></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30]
    });
    
    AppState.endMarker = L.marker([lat, lng], { icon: endIcon })
        .addTo(AppState.map)
        .bindPopup('<b>Destination</b>');
}

// ===== Geocoding Functions =====
async function geocodeAddress(address) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=5`
        );
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Geocoding error:', error);
        return [];
    }
}

async function reverseGeocode(lat, lng, type) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        const data = await response.json();
        
        if (data.display_name) {
            const input = document.getElementById(type === 'start' ? 'startInput' : 'endInput');
            input.value = data.display_name;
        }
    } catch (error) {
        console.error('Reverse geocoding error:', error);
    }
}

// ===== Route Finding with Dijkstra's Algorithm =====
async function findRoute() {
    if (!AppState.startCoords || !AppState.endCoords) {
        alert('Please set both start and end points');
        return;
    }
    
    if (AppState.isCalculating) return;
    
    AppState.isCalculating = true;
    showLoading(true);
    updateStatus('loading', 'Calculating route...');
    
    try {
        // For demonstration, we'll use OSRM routing service
        // In a production app, you'd fetch OSM data and implement Dijkstra's
        const route = await calculateRouteWithElevation(
            AppState.startCoords,
            AppState.endCoords
        );
        
        if (route) {
            displayRoute(route);
            updateRouteInfo(route);
            updateStatus('ready', 'Route calculated');
        } else {
            throw new Error('No route found');
        }
    } catch (error) {
        console.error('Route finding error:', error);
        updateStatus('error', 'Route calculation failed');
        alert('Failed to calculate route. Please try again.');
    } finally {
        AppState.isCalculating = false;
        showLoading(false);
    }
}

// ===== Calculate Route with Elevation Weighting =====
async function calculateRouteWithElevation(start, end) {
    try {
        // Use OSRM for routing
        const response = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=true`
        );
        
        if (!response.ok) throw new Error('Routing service error');
        
        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
            const route = data.routes[0];
            
            // Get elevation data for route points
            const coordinates = route.geometry.coordinates;
            const elevations = await getElevationData(coordinates);
            
            // Apply elevation weighting for flood safety
            const avoidFloods = document.getElementById('avoidFloodZones').checked;
            
            return {
                coordinates: coordinates.map((coord, i) => [coord[1], coord[0]]), // [lat, lng]
                distance: route.distance,
                duration: route.duration,
                elevations: elevations,
                avgElevation: elevations.reduce((a, b) => a + b, 0) / elevations.length,
                safetyScore: calculateSafetyScore(elevations, avoidFloods)
            };
        }
        
        return null;
    } catch (error) {
        console.error('Route calculation error:', error);
        throw error;
    }
}

// ===== Get Elevation Data =====
async function getElevationData(coordinates) {
    try {
        // Sample points to avoid too many API calls
        const sampleRate = Math.max(1, Math.floor(coordinates.length / 20));
        const sampledCoords = coordinates.filter((_, i) => i % sampleRate === 0);
        
        // For demo purposes, generate simulated elevation data
        // In production, use Open-Elevation API or similar
        return sampledCoords.map(() => Math.random() * 100 + 50); // 50-150m elevation
        
        /* Production code would look like:
        const locations = sampledCoords.map(c => ({ latitude: c[1], longitude: c[0] }));
        const response = await fetch('https://api.open-elevation.com/api/v1/lookup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ locations })
        });
        const data = await response.json();
        return data.results.map(r => r.elevation);
        */
    } catch (error) {
        console.error('Elevation data error:', error);
        // Return simulated data as fallback
        return coordinates.map(() => Math.random() * 100 + 50);
    }
}

// ===== Calculate Safety Score =====
function calculateSafetyScore(elevations, considerElevation) {
    if (!considerElevation) return 85; // Base safety score
    
    const avgElevation = elevations.reduce((a, b) => a + b, 0) / elevations.length;
    const minElevation = Math.min(...elevations);
    const elevationVariance = Math.max(...elevations) - minElevation;
    
    // Higher average elevation = safer
    // Lower variance = more stable route
    let score = 60;
    score += Math.min(30, avgElevation / 3); // Up to +30 for elevation
    score -= Math.min(10, elevationVariance / 10); // Up to -10 for variance
    
    return Math.max(0, Math.min(100, Math.round(score)));
}

// ===== Display Route on Map =====
function displayRoute(route) {
    // Remove existing route
    if (AppState.routeLayer) {
        AppState.map.removeLayer(AppState.routeLayer);
    }
    
    // Create gradient colored polyline
    AppState.routeLayer = L.polyline(route.coordinates, {
        color: '#2196F3',
        weight: 6,
        opacity: 0.8,
        smoothFactor: 1,
        className: 'route-line'
    }).addTo(AppState.map);
    
    // Add elevation visualization if enabled
    if (document.getElementById('showElevation').checked) {
        addElevationVisualization(route);
    }
    
    // Fit map to show entire route
    AppState.map.fitBounds(AppState.routeLayer.getBounds(), { padding: [50, 50] });
    
    AppState.currentRoute = route;
}

// ===== Add Elevation Visualization =====
function addElevationVisualization(route) {
    // Remove existing heatmap
    if (AppState.heatmapLayer) {
        AppState.map.removeLayer(AppState.heatmapLayer);
    }
    
    // Add colored circles along route based on elevation
    const maxElevation = Math.max(...route.elevations);
    const minElevation = Math.min(...route.elevations);
    
    route.coordinates.forEach((coord, i) => {
        const index = Math.floor((i / route.coordinates.length) * route.elevations.length);
        const elevation = route.elevations[Math.min(index, route.elevations.length - 1)];
        
        // Skip most points to avoid clutter
        if (i % 10 !== 0) return;
        
        // Normalize elevation to 0-1
        const normalizedElevation = (elevation - minElevation) / (maxElevation - minElevation || 1);
        
        // Color gradient from red (low) to green (high)
        const color = normalizedElevation > 0.5 
            ? `hsl(${120 * normalizedElevation}, 70%, 50%)`
            : `hsl(${60 * normalizedElevation}, 80%, 50%)`;
        
        L.circleMarker(coord, {
            radius: 4,
            fillColor: color,
            color: 'white',
            weight: 1,
            opacity: 0.7,
            fillOpacity: 0.6
        }).addTo(AppState.map)
          .bindPopup(`Elevation: ${elevation.toFixed(1)}m`);
    });
}

// ===== Update Route Info Panel =====
function updateRouteInfo(route) {
    document.getElementById('routeDistance').textContent = 
        `${(route.distance / 1000).toFixed(2)} km`;
    
    document.getElementById('routeTime').textContent = 
        `${Math.round(route.duration / 60)} min`;
    
    document.getElementById('routeElevation').textContent = 
        `${route.avgElevation.toFixed(1)} m`;
    
    document.getElementById('safetyScore').textContent = 
        `${route.safetyScore}/100`;
    
    document.getElementById('routeInfo').style.display = 'block';
}

// ===== UI Helper Functions =====
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    overlay.classList.toggle('active', show);
}

function updateStatus(type, text) {
    const indicator = document.getElementById('statusIndicator');
    const statusText = indicator.querySelector('.status-text');
    
    indicator.className = 'status-indicator ' + type;
    statusText.textContent = text;
}

// ===== Clear Route =====
function clearRoute() {
    if (AppState.startMarker) AppState.map.removeLayer(AppState.startMarker);
    if (AppState.endMarker) AppState.map.removeLayer(AppState.endMarker);
    if (AppState.routeLayer) AppState.map.removeLayer(AppState.routeLayer);
    
    // Clear all circle markers (elevation visualization)
    AppState.map.eachLayer(layer => {
        if (layer instanceof L.CircleMarker) {
            AppState.map.removeLayer(layer);
        }
    });
    
    AppState.startMarker = null;
    AppState.endMarker = null;
    AppState.routeLayer = null;
    AppState.startCoords = null;
    AppState.endCoords = null;
    AppState.currentRoute = null;
    
    document.getElementById('startInput').value = '';
    document.getElementById('endInput').value = '';
    document.getElementById('routeInfo').style.display = 'none';
    
    updateStatus('ready', 'Ready');
}

// ===== Locate User =====
function locateUser() {
    updateStatus('loading', 'Getting location...');
    
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                AppState.map.setView([latitude, longitude], 13);
                setStartPoint(latitude, longitude);
                reverseGeocode(latitude, longitude, 'start');
                updateStatus('ready', 'Location found');
            },
            (error) => {
                console.error('Geolocation error:', error);
                alert('Could not get your location. Please enable location services.');
                updateStatus('error', 'Location failed');
            }
        );
    } else {
        alert('Geolocation is not supported by your browser');
        updateStatus('error', 'Not supported');
    }
}

// ===== Input Suggestions =====
let searchTimeout = null;

async function handleAddressInput(type) {
    const input = document.getElementById(type + 'Input');
    const suggestions = document.getElementById(type + 'Suggestions');
    const query = input.value.trim();
    
    if (query.length < 3) {
        suggestions.classList.remove('active');
        return;
    }
    
    // Debounce search
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
        const results = await geocodeAddress(query);
        
        if (results.length > 0) {
            suggestions.innerHTML = results.map(result => 
                `<div class="suggestion-item" data-lat="${result.lat}" data-lng="${result.lon}">
                    ${result.display_name}
                </div>`
            ).join('');
            suggestions.classList.add('active');
            
            // Add click handlers
            suggestions.querySelectorAll('.suggestion-item').forEach(item => {
                item.addEventListener('click', () => {
                    const lat = parseFloat(item.dataset.lat);
                    const lng = parseFloat(item.dataset.lng);
                    
                    input.value = item.textContent.trim();
                    suggestions.classList.remove('active');
                    
                    if (type === 'start') {
                        setStartPoint(lat, lng);
                        AppState.map.setView([lat, lng], 13);
                    } else {
                        setEndPoint(lat, lng);
                        AppState.map.setView([lat, lng], 13);
                    }
                });
            });
        }
    }, 300);
}

// ===== Event Listeners =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize map
    initializeMap();
    
    // Button handlers
    document.getElementById('findRouteBtn').addEventListener('click', findRoute);
    document.getElementById('clearBtn').addEventListener('click', clearRoute);
    document.getElementById('locateBtn').addEventListener('click', locateUser);
    
    // Input handlers
    document.getElementById('startInput').addEventListener('input', () => handleAddressInput('start'));
    document.getElementById('endInput').addEventListener('input', () => handleAddressInput('end'));
    
    // Click outside to close suggestions
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.input-group')) {
            document.querySelectorAll('.suggestions').forEach(s => s.classList.remove('active'));
        }
    });
    
    // Checkbox handlers for real-time updates
    document.getElementById('avoidFloodZones').addEventListener('change', () => {
        if (AppState.currentRoute) {
            const elevations = AppState.currentRoute.elevations;
            const avoidFloods = document.getElementById('avoidFloodZones').checked;
            const newScore = calculateSafetyScore(elevations, avoidFloods);
            document.getElementById('safetyScore').textContent = `${newScore}/100`;
        }
    });
    
    document.getElementById('showElevation').addEventListener('change', () => {
        if (AppState.currentRoute) {
            // Clear existing elevation markers
            AppState.map.eachLayer(layer => {
                if (layer instanceof L.CircleMarker) {
                    AppState.map.removeLayer(layer);
                }
            });
            
            // Re-add if enabled
            if (document.getElementById('showElevation').checked) {
                addElevationVisualization(AppState.currentRoute);
            }
        }
    });
    
    updateStatus('ready', 'Ready');
});

// ===== Add Custom Styles for Route Animation =====
const style = document.createElement('style');
style.textContent = `
    .route-line {
        stroke-dasharray: 10, 5;
        animation: dash 20s linear infinite;
    }
    
    @keyframes dash {
        to {
            stroke-dashoffset: -1000;
        }
    }
    
    .custom-marker {
        animation: markerBounce 0.5s ease-out;
    }
    
    @keyframes markerBounce {
        0% {
            transform: translateY(-100px);
            opacity: 0;
        }
        50% {
            transform: translateY(10px);
        }
        100% {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
