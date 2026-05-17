package com.example.neuro.services;

import com.example.neuro.util.GeoUtils;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class ETAService {

    public Map<String, Object> predictETA(double currentLat, double currentLng, double destLat, double destLng, double trafficIntensity) {
        double distanceKm = GeoUtils.calculateDistance(currentLat, currentLng, destLat, destLng);
        
        // Base speed (average city speed in India)
        double baseSpeedKmh = 35.0; 
        
        // Adjust speed based on traffic intensity (0.0 to 1.0)
        // If intensity is 1.0 (extreme jam), speed drops significantly
        double adjustedSpeedKmh = baseSpeedKmh * (1.0 - (trafficIntensity * 0.7)); 
        if (adjustedSpeedKmh < 5.0) adjustedSpeedKmh = 5.0; // Minimum crawl speed
        
        double timeHours = distanceKm / adjustedSpeedKmh;
        int timeMins = (int) Math.round(timeHours * 60);
        
        Map<String, Object> eta = new HashMap<>();
        eta.put("distanceKm", Math.round(distanceKm * 100.0) / 100.0);
        eta.put("durationMins", timeMins);
        eta.put("adjustedSpeedKmh", Math.round(adjustedSpeedKmh * 10.0) / 10.0);
        eta.put("trafficFactor", trafficIntensity > 0.8 ? "High" : trafficIntensity > 0.4 ? "Moderate" : "Low");
        
        return eta;
    }
}
