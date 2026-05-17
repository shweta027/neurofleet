package com.example.neuro.services;

import com.example.neuro.model.Trip;
import com.example.neuro.model.TripRepository;
import com.example.neuro.model.Vehicle;
import com.example.neuro.model.VehicleRepository;
import com.example.neuro.model.VehicleStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PredictionService {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private TripRepository tripRepository;

    /**
     * Predicts vehicle availability for the next 24 hours in 3-hour increments.
     */
    public List<Map<String, Object>> predictAvailability() {
        List<Vehicle> allVehicles = vehicleRepository.findAll();
        List<Trip> activeTrips = tripRepository.findByStatus(Trip.TripStatus.ONGOING);
        
        long totalFleet = allVehicles.size();
        long currentAvailable = allVehicles.stream()
                .filter(v -> v.getStatus() == VehicleStatus.AVAILABLE)
                .count();

        List<Map<String, Object>> predictions = new ArrayList<>();
        
        // Simulating a prediction logic:
        // We assume active trips finish over time, and new maintenance might occur.
        for (int hour = 0; hour <= 24; hour += 3) {
            Map<String, Object> prediction = new HashMap<>();
            prediction.put("time", hour + "h");
            
            // Heuristic: Trips finish, some vehicles go to maintenance
            double decayFactor = Math.exp(-hour / 12.0); // Simple decay for active trips
            
            // Add some "intelligence" noise based on time of day
            double timeVariation = 0.1 * Math.sin(System.currentTimeMillis() / 10000.0 + hour);
            long predictedAvailable = (long) (currentAvailable + (activeTrips.size() * (1 - decayFactor)) + (totalFleet * timeVariation));
            
            // Ensure it's within bounds [0, totalFleet]
            predictedAvailable = Math.max(0, Math.min(predictedAvailable, totalFleet));
            
            prediction.put("hour", hour);
            prediction.put("label", hour == 0 ? "Now" : "+" + hour + "h");
            prediction.put("availableVehicles", predictedAvailable);
            prediction.put("demandForecast", (int)(totalFleet * (0.4 + 0.3 * Math.sin(hour / 4.0 + System.currentTimeMillis() / 50000.0)))); // Periodic dynamic demand
            
            predictions.add(prediction);
        }
        
        return predictions;
    }

    public Map<String, Object> getWaitTimePrediction(String location) {
        // Mock logic for wait time prediction
        int baseWaitTime = 5; // minutes
        long availableNearby = vehicleRepository.findByStatus(VehicleStatus.AVAILABLE).size() / 2; // Simulated nearby
        
        int predictedWait = Math.max(2, baseWaitTime + (10 - (int)availableNearby * 2));
        
        Map<String, Object> result = new HashMap<>();
        result.put("location", location);
        result.put("predictedWaitTime", predictedWait);
        result.put("confidence", 85);
        result.put("recommendation", predictedWait > 10 ? "High demand. Book now to secure a vehicle." : "Vehicles available nearby.");
        
        return result;
    }
}
