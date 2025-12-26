// Location service for geofencing attendance
// This ensures staff can only mark attendance at store location

const STORE_LOCATIONS = {
  store1: {
    name: "JK Fancy Store - Main",
    latitude: 12.9716,  // Replace with your actual store coordinates
    longitude: 77.5946,
    radius: 100 // meters - staff must be within 100m
  },
  store2: {
    name: "JK Fancy Store - Branch",
    latitude: 12.9716,
    longitude: 77.5946,
    radius: 100
  }
};

/**
 * Calculate distance between two coordinates using Haversine formula
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Get user's current location
 */
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
};

/**
 * Check if user is within allowed store radius
 */
export const isWithinStoreRadius = async (storeId) => {
  try {
    const currentLocation = await getCurrentLocation();
    const store = STORE_LOCATIONS[storeId];

    if (!store) {
      throw new Error('Store not found');
    }

    const distance = calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      store.latitude,
      store.longitude
    );

    return {
      isWithin: distance <= store.radius,
      distance: Math.round(distance),
      storeName: store.name,
      userLocation: currentLocation
    };
  } catch (error) {
    throw error;
  }
};

/**
 * Format location for display
 */
export const formatLocation = (lat, lon) => {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
};

export { STORE_LOCATIONS };
