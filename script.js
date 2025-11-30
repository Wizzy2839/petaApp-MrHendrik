const apiKey = 'YOUR_API_KEY';
let map;
let marker;

// Event Listener saat DOM (halaman) selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    initMap();
});

// Fungsi Inisialisasi Peta
function initMap() {
    // Koordinat default (Jakarta)
    const defaultLat = -6.2088;
    const defaultLng = 106.8456;

    map = L.map('map', {
        zoomControl: false // Menyembunyikan zoom control default (agar bisa dipindah posisinya)
    }).setView([defaultLat, defaultLng], 12);

    // Menambahkan Tile Layer
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OSM'
    }).addTo(map);

    // Menambahkan marker awal
    marker = L.marker([defaultLat, defaultLng]).addTo(map)
        .bindPopup('<span style="color:black">Lokasi Awal: Jakarta</span>') 
        .openPopup();
        
    // Menambahkan zoom control di pojok kanan bawah
    L.control.zoom({
        position: 'bottomright'
    }).addTo(map);
}

// Fungsi Pencarian Lokasi
async function searchLocation() {
    const input = document.getElementById('cityInput');
    const city = input.value.trim();
    const spinner = document.getElementById('loading-spinner');
    const infoBox = document.getElementById('location-info');

    if (!city) {
        alert("Silakan masukkan nama kota!");
        return;
    }

    // Tampilkan loading spinner
    spinner.style.display = 'block';
    
    try {
        // Request ke Nominatim API
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data && data.length > 0) {
            const result = data[0];
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);
            const displayName = result.display_name;

            // Update Peta
            updateMap(lat, lon, displayName);

            // Update Info Text
            document.getElementById('display-name').textContent = displayName;
            document.getElementById('display-lat').textContent = lat.toFixed(5);
            document.getElementById('display-lon').textContent = lon.toFixed(5);
            
            // Tampilkan Info Box
            infoBox.classList.remove('hidden');
            infoBox.classList.add('animate-fade-in-up');

        } else {
            alert("Kota tidak ditemukan.");
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Gagal mengambil data.");
    } finally {
        // Sembunyikan loading spinner
        spinner.style.display = 'none';
    }
}

// Fungsi Update Posisi Peta
function updateMap(lat, lng, name) {
    map.setView([lat, lng], 13);
    
    if (marker) {
        marker.setLatLng([lat, lng]);
    } else {
        marker = L.marker([lat, lng]).addTo(map);
    }
    
    // Popup style inline untuk memastikan teks berwarna hitam di atas background putih
    marker.bindPopup(`<span style="color:#333; font-weight:bold;">${name}</span>`).openPopup();
}

// Event Listener untuk tombol Enter
document.getElementById('cityInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') searchLocation();
});