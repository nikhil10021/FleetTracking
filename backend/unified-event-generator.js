const { generateEventId } = require('./event-generators');

// Generate ALL events in a single loop with dynamic timestamps
function generateAllEventsInSingleLoop(
    coordinates,
    baseTime,
    vehicleId,
    tripId,
    deviceId,
    baseTimeInterval = 30,
    shouldCancel = false
) {
    // >>>> Declare events array at start <<<<
    const events = [];

    // ---- Example event generation logic (simplified) ----
    // Add a trip_started event
    events.push({
        event_id: generateEventId(),
        event_type: "trip_started",
        timestamp: baseTime.toISOString(),
        vehicle_id: vehicleId,
        trip_id: tripId,
        device_id: deviceId,
        location: {
            lat: coordinates[0][1],
            lng: coordinates[0][0]
        }
    });

    // Generate location_ping events for each coordinate
    for (let i = 0; i < coordinates.length; i++) {
        const coord = coordinates[i];
        const timestamp = new Date(baseTime.getTime() + i * baseTimeInterval * 1000).toISOString();

        events.push({
            event_id: generateEventId(),
            event_type: "location_ping",
            timestamp,
            vehicle_id: vehicleId,
            trip_id: tripId,
            device_id: deviceId,
            location: {
                lat: coord[1],
                lng: coord[0]
            },
            movement: {
                speed_kmh: 40 + Math.random() * 60,
                heading_degrees: 0,
                moving: true
            }
        });

        // Example cancellation: If shouldCancel and reach halfway, add cancellation event and stop
        if (shouldCancel && i === Math.floor(coordinates.length / 2)) {
            events.push({
                event_id: generateEventId(),
                event_type: "trip_cancelled",
                timestamp,
                vehicle_id: vehicleId,
                trip_id: tripId,
                device_id: deviceId,
                cancellation_reason: "simulated_event"
            });
            break;
        }
    }

    // Add trip_completed (if not cancelled)
    if (!shouldCancel) {
        events.push({
            event_id: generateEventId(),
            event_type: "trip_completed",
            timestamp: new Date(baseTime.getTime() + coordinates.length * baseTimeInterval * 1000).toISOString(),
            vehicle_id: vehicleId,
            trip_id: tripId,
            device_id: deviceId,
            location: {
                lat: coordinates[coordinates.length - 1][1],
                lng: coordinates[coordinates.length - 1][0]
            }
        });
    }

    // ---- End of event generation ----

    return events;
}

// Example helper functions (put here if needed)
function calculateDistance(coord1, coord2) {
    const R = 6371; // Earth's radius in km
    const dLat = (coord2[1] - coord1[1]) * Math.PI / 180;
    const dLng = (coord2[0] - coord1[0]) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(coord1[1] * Math.PI / 180) * Math.cos(coord2[1] * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function calculateHeading(coord1, coord2) {
    const dLng = (coord2[0] - coord1[0]) * Math.PI / 180;
    const lat1 = coord1[1] * Math.PI / 180;
    const lat2 = coord2[1] * Math.PI / 180;
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) -
              Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    const heading = Math.atan2(y, x) * 180 / Math.PI;
    return (heading + 360) % 360;
}

module.exports = {
    generateAllEventsInSingleLoop
};
