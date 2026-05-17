package com.example.neuro.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/traffic")
@CrossOrigin(origins = "*")
public class TrafficController {

    // Mock data for real-time traffic hotspots
    // In a real production app, this would call TomTom, Google Maps, or HERE Traffic API
    @GetMapping("/live")
    public List<Map<String, Object>> getLiveTraffic() {
        List<Map<String, Object>> hotspots = new ArrayList<>();
        
        // Pan-India Traffic Hotspots - Comprehensive List
        Random rand = new Random();
        
        // North India
        hotspots.add(createHotspot(28.6304, 77.2177, "Heavy Jam", "Connaught Place, Delhi", 0.9));
        hotspots.add(createHotspot(30.7333, 76.7794, "Slow Moving", "Sec 17, Chandigarh", 0.6));
        hotspots.add(createHotspot(31.6340, 74.8723, "Moderate Traffic", "Golden Temple Rd, Amritsar", 0.7));
        hotspots.add(createHotspot(26.9124, 75.7873, "Heavy Jam", "Johari Bazar, Jaipur", 0.8));
        hotspots.add(createHotspot(26.8467, 80.9462, "Moderate Traffic", "Hazratganj, Lucknow", 0.6));
        
        // West India
        hotspots.add(createHotspot(19.0760, 72.8777, "Heavy Jam", "Dadar, Mumbai", 0.95));
        hotspots.add(createHotspot(18.5204, 73.8567, "Heavy Jam", "Shivaji Nagar, Pune", 0.85));
        hotspots.add(createHotspot(23.0225, 72.5714, "Moderate Traffic", "Satellite, Ahmedabad", 0.65));
        hotspots.add(createHotspot(21.1702, 72.8311, "Slow Traffic", "Ring Rd, Surat", 0.55));
        hotspots.add(createHotspot(15.2993, 74.1240, "Clear Road", "Panjim, Goa", 0.3));
        
        // South India
        hotspots.add(createHotspot(12.9716, 77.5946, "Extreme Congestion", "Silk Board, Bangalore", 1.0));
        hotspots.add(createHotspot(12.9279, 77.6271, "Heavy Jam", "Koramangala, Bangalore", 0.9));
        hotspots.add(createHotspot(17.3850, 78.4867, "Heavy Jam", "Charminar, Hyderabad", 0.8));
        hotspots.add(createHotspot(17.4483, 78.3915, "Moderate Traffic", "Hitech City, Hyderabad", 0.7));
        hotspots.add(createHotspot(13.0827, 80.2707, "Heavy Jam", "Anna Salai, Chennai", 0.85));
        hotspots.add(createHotspot(9.9312, 76.2673, "Moderate Traffic", "MG Rd, Kochi", 0.6));
        hotspots.add(createHotspot(8.5241, 76.9366, "Slow Traffic", "East Fort, Trivandrum", 0.5));
        
        // East India
        hotspots.add(createHotspot(22.5726, 88.3639, "Heavy Jam", "Howrah Bridge, Kolkata", 0.9));
        hotspots.add(createHotspot(20.2961, 85.8245, "Moderate Traffic", "Janpath, Bhubaneswar", 0.6));
        hotspots.add(createHotspot(25.5941, 85.1376, "Heavy Jam", "Gandhi Maidan, Patna", 0.8));
        hotspots.add(createHotspot(26.1445, 91.7362, "Moderate Traffic", "Paltan Bazaar, Guwahati", 0.7));

        // Central India
        hotspots.add(createHotspot(23.2599, 77.4126, "Moderate Traffic", "MP Nagar, Bhopal", 0.6));
        hotspots.add(createHotspot(22.7196, 75.8577, "Heavy Jam", "Rajwada, Indore", 0.8));
        
        // Apply minor real-time jitter
        for (Map<String, Object> spot : hotspots) {
            double intensity = (double) spot.get("intensity");
            spot.put("intensity", Math.min(1.0, Math.max(0.1, intensity + (rand.nextDouble() - 0.5) * 0.1)));
        }
        
        return hotspots;
    }

    private Map<String, Object> createHotspot(double lat, double lng, String status, String location, double intensity) {
        Map<String, Object> spot = new HashMap<>();
        spot.put("lat", lat);
        spot.put("lng", lng);
        spot.put("status", status);
        spot.put("location", location);
        spot.put("intensity", intensity);
        spot.put("updatedAt", System.currentTimeMillis());
        return spot;
    }
}
