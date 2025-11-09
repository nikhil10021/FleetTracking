const axios = require('axios');
const fs = require('fs');
const {
    generateEventId,
    generateTimestamp
} = require('./event-generators');
const { generateAllEventsInSingleLoop } = require('./unified-event-generator');

const getCurrentDateTime = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const time = now.toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS
    return `${date}-${time}`;
};

const ASSESSMENT_FOLDER = `assessment-${getCurrentDateTime()}`;

const ROUTE_POOLS = {
    longHaul: [
        { start: [-74.0060, 40.7128], end: [-118.2437, 34.0522], desc: "New York to Los Angeles - Transcontinental freight" },
        { start: [-122.4194, 37.7749], end: [-80.1918, 25.7617], desc: "San Francisco to Miami - Coast-to-coast delivery" },
        { start: [-87.6298, 41.8781], end: [-122.3321, 47.6062], desc: "Chicago to Seattle - Midwest to Pacific Northwest" },
        { start: [-95.3698, 29.7604], end: [-71.0589, 42.3601], desc: "Houston to Boston - South to Northeast corridor" }
    ],
    urban: [
        { start: [-87.6298, 41.8781], end: [-87.9073, 42.0451], desc: "Chicago Downtown to Schaumburg - Urban sprawl" },
        { start: [-118.2437, 34.0522], end: [-118.4912, 34.0195], desc: "Los Angeles to Santa Monica - Metro delivery" },
        { start: [-74.0060, 40.7128], end: [-74.1724, 40.7348], desc: "Manhattan to Newark - Cross-river urban route" },
        { start: [-122.4194, 37.7749], end: [-122.2711, 37.8044], desc: "San Francisco to Oakland - Bay Area commute" }
    ],
    mountain: [
        { start: [-104.9903, 39.7392], end: [-111.8910, 40.7608], desc: "Denver to Salt Lake City - Rocky Mountain crossing" },
        { start: [-111.8910, 40.7608], end: [-116.2023, 43.6150], desc: "Salt Lake City to Boise - Mountain desert route" },
        { start: [-105.0178, 39.7391], end: [-106.3175, 39.5501], desc: "Denver to Vail - High altitude mountain route" },
        { start: [-119.7871, 36.7378], end: [-118.8597, 37.7749], desc: "Fresno to Yosemite area - Sierra Nevada foothills" }
    ],
    southern: [
        { start: [-95.3698, 29.7604], end: [-80.1918, 25.7617], desc: "Houston to Miami - Gulf Coast corridor" },
        { start: [-84.3880, 33.7490], end: [-90.0715, 29.9511], desc: "Atlanta to New Orleans - Deep South route" },
        { start: [-97.7431, 30.2672], end: [-106.4869, 31.7619], desc: "Austin to El Paso - Texas desert crossing" },
        { start: [-82.4584, 27.9506], end: [-81.3792, 28.5383], desc: "Tampa to Orlando - Florida corridor" }
    ],
    regional: [
        { start: [-122.3321, 47.6062], end: [-122.6784, 45.5152], desc: "Seattle to Portland - I-5 Pacific corridor" },
        { start: [-71.0589, 42.3601], end: [-74.0060, 40.7128], desc: "Boston to New York - Northeast megalopolis" },
        { start: [-83.0458, 42.3314], end: [-87.6298, 41.8781], desc: "Detroit to Chicago - Great Lakes industrial" },
        { start: [-121.4944, 38.5816], end: [-119.7871, 36.7378], desc: "Sacramento to Fresno - Central Valley agriculture" }
    ]
};

function getRandomizedScenarios() {
    const longHaulRoute = ROUTE_POOLS.longHaul[Math.floor(Math.random() * ROUTE_POOLS.longHaul.length)];
    const urbanRoute = ROUTE_POOLS.urban[Math.floor(Math.random() * ROUTE_POOLS.urban.length)];
    const mountainRoute = ROUTE_POOLS.mountain[Math.floor(Math.random() * ROUTE_POOLS.mountain.length)];
    const southernRoute = ROUTE_POOLS.southern[Math.floor(Math.random() * ROUTE_POOLS.southern.length)];
    const regionalRoute = ROUTE_POOLS.regional[Math.floor(Math.random() * ROUTE_POOLS.regional.length)];

    return [
        {
            id: 1,
            name: "Cross-Country Long Haul",
            description: longHaulRoute.desc,
            startCoords: longHaulRoute.start,
            endCoords: longHaulRoute.end,
            vehicleId: "VH_001",
            tripId: "trip_20251103_080000",
            deviceId: "GPS_DEVICE_001",
            baseTime: new Date('2025-11-03T08:00:00.000Z'),
            timeInterval: 90, // 1.5 minute intervals for very long trip
            cancellationChance: 0.0,
            filename: `${ASSESSMENT_FOLDER}/trip_1_cross_country.json`
        },
        {
            id: 2,
            name: "Urban Dense Delivery",
            description: urbanRoute.desc,
            startCoords: urbanRoute.start,
            endCoords: urbanRoute.end,
            vehicleId: "VH_002",
            tripId: "trip_20251103_090000",
            deviceId: "GPS_DEVICE_002",
            baseTime: new Date('2025-11-03T09:00:00.000Z'),
            timeInterval: 25, // 25 second intervals for dense urban tracking
            cancellationChance: 0.0,
            filename: `${ASSESSMENT_FOLDER}/trip_2_urban_dense.json`
        },
        {
            id: 3,
            name: "Mountain Route Cancelled",
            description: mountainRoute.desc + " - Cancelled due to weather conditions",
            startCoords: mountainRoute.start,
            endCoords: mountainRoute.end,
            vehicleId: "VH_003",
            tripId: "trip_20251103_100000",
            deviceId: "GPS_DEVICE_003",
            baseTime: new Date('2025-11-03T10:00:00.000Z'),
            timeInterval: 45,
            cancellationChance: 1.0, // Guaranteed cancellation
            filename: `${ASSESSMENT_FOLDER}/trip_3_mountain_cancelled.json`
        },
        {
            id: 4,
            name: "Southern Technical Issues",
            description: southernRoute.desc + " - Route with technical problems",
            startCoords: southernRoute.start,
            endCoords: southernRoute.end,
            vehicleId: "VH_004",
            tripId: "trip_20251103_110000",
            deviceId: "GPS_DEVICE_004",
            baseTime: new Date('2025-11-03T11:00:00.000Z'),
            timeInterval: 50,
            cancellationChance: 0.0,
            filename: `${ASSESSMENT_FOLDER}/trip_4_southern_technical.json`
        },
        {
            id: 5,
            name: "Regional Logistics",
            description: regionalRoute.desc + " - Regional logistics with fuel management",
            startCoords: regionalRoute.start,
            endCoords: regionalRoute.end,
            vehicleId: "VH_005",
            tripId: "trip_20251103_120000",
            deviceId: "GPS_DEVICE_005",
            baseTime: new Date('2025-11-03T12:00:00.000Z'),
            timeInterval: 35,
            cancellationChance: 0.0,
            filename: `${ASSESSMENT_FOLDER}/trip_5_regional_logistics.json`
        }
    ];
}

async function fetchRoute(startCoords, endCoords) {
    try {
        const url = `http://router.project-osrm.org/route/v1/driving/${startCoords[0]},${startCoords[1]};${endCoords[0]},${endCoords[1]}?overview=full&geometries=geojson`;
        const response = await axios.get(url);
        if (response.data.routes && response.data.routes.length > 0) {
            const route = response.data.routes[0];
            return route.geometry.coordinates;
        } else {
            throw new Error('No route found');
        }
    } catch (error) {
        console.error('Error fetching route:', error.message);
        throw error;
    }
}

async function generateTripScenario(scenario) {
    console.log(`\n🚗 Generating ${scenario.name}...`);
    console.log(`📍 Route: ${scenario.description}`);

    const coordinates = await fetchRoute(scenario.startCoords, scenario.endCoords);
    console.log(`📊 Route: ${(coordinates.length * scenario.timeInterval / 3600).toFixed(1)} hours, ${coordinates.length} points`);

    let allEvents = generateAllEventsInSingleLoop(coordinates, scenario.baseTime, scenario.vehicleId, scenario.tripId, scenario.deviceId, scenario.timeInterval, scenario.cancellationChance > 0);

    allEvents.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    if (!fs.existsSync(ASSESSMENT_FOLDER)) {
        fs.mkdirSync(ASSESSMENT_FOLDER, { recursive: true });
    }

    fs.writeFileSync(scenario.filename, JSON.stringify(allEvents, null, 2));

    console.log(`✅ Generated ${allEvents.length} events for ${scenario.name} saved to ${scenario.filename}`);

    const wasCancelled = allEvents.some(event => event.event_type === 'trip_cancelled');

    return {
        scenario: scenario.name,
        eventCount: allEvents.length,
        cancelled: wasCancelled
    };
}

async function generateAllAssessmentTrips() {
    console.log('🚀 Generating Fleet Tracking Assessment Data...\n');

    const scenarios = getRandomizedScenarios();

    const results = [];
    for (const scenario of scenarios) {
        try {
            const result = await generateTripScenario(scenario);
            results.push(result);
        } catch (error) {
            console.error(`Failed to generate ${scenario.name}:`, error.message);
        }
    }

    console.log('\n📋 Assessment Data Summary:');
    results.forEach((result, index) => {
        const status = result.cancelled ? '🚨 CANCELLED' : '✅ COMPLETED';
        console.log(`${index + 1}. ${result.scenario}: ${result.eventCount} events ${status}`);
    });

    console.log(`\n🎯 All files saved to: ${ASSESSMENT_FOLDER}/`);
}

// Run the script if executed directly
if (require.main === module) {
    generateAllAssessmentTrips();
}

module.exports = {
    generateAllAssessmentTrips,
    generateTripScenario,
    getRandomizedScenarios,
    ROUTE_POOLS
};
