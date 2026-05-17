package com.example.neuro.services;

import com.example.neuro.model.Vehicle;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class FareService {

    public Map<String, Object> calculateFare(Vehicle vehicle, double distanceKm, int estimatedTimeMins) {
        double baseFare = 50.0; // Standard base fare
        double ratePerKm = vehicle.getRatekm() != null ? vehicle.getRatekm() : 12.0;
        double ratePerMin = 2.0; // Charge per minute of travel
        
        // Dynamic Surge Logic (Simulated)
        double surgeMultiplier = calculateSurgeMultiplier();
        
        double distanceFare = distanceKm * ratePerKm;
        double timeCharge = estimatedTimeMins * ratePerMin;
        
        double totalFare = (baseFare + distanceFare + timeCharge) * surgeMultiplier;
        
        Map<String, Object> breakdown = new HashMap<>();
        breakdown.put("baseFare", baseFare);
        breakdown.put("distanceFare", Math.round(distanceFare * 100.0) / 100.0);
        breakdown.put("timeCharge", Math.round(timeCharge * 100.0) / 100.0);
        breakdown.put("surgeMultiplier", surgeMultiplier);
        breakdown.put("totalFare", Math.round(totalFare));
        breakdown.put("currency", "₹");
        
        return breakdown;
    }

    private double calculateSurgeMultiplier() {
        // Simple logic: Surge between 1.1x and 2.0x during "peak" hours or high demand
        int hour = java.time.LocalTime.now().getHour();
        if ((hour >= 8 && hour <= 11) || (hour >= 18 && hour <= 21)) {
            return 1.5; // Fixed peak surge
        }
        return 1.0 + (Math.random() * 0.2); // Random minor demand surge
    }
}
