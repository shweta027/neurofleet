package com.example.neuro.controller;

import com.example.neuro.model.TripRepository;
import com.example.neuro.model.Vehicle;
import com.example.neuro.model.VehicleRepository;
import com.example.neuro.model.VehicleStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @GetMapping("/ride-history")
    public List<Map<String, Object>> getRideHistory() {
        List<Map<String, Object>> history = new ArrayList<>();
        tripRepository.findAll().forEach(trip -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", trip.getId());
            map.put("pickup", trip.getPickupLocation());
            map.put("destination", trip.getDestination());
            map.put("status", trip.getStatus());
            map.put("date", trip.getCreatedAt());
            history.add(map);
        });

        // Add dummy data if history is empty for demonstration
        if (history.isEmpty()) {
            history.add(createDummyTrip(101L, "Delhi Airport", "Gurugram Phase 3", "COMPLETED"));
            history.add(createDummyTrip(102L, "Noida Sector 18", "Connaught Place", "COMPLETED"));
            history.add(createDummyTrip(103L, "Dwarka Sector 10", "Janakpuri", "COMPLETED"));
        }
        return history;
    }

    private Map<String, Object> createDummyTrip(Long id, String pickup, String dest, String status) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", id);
        map.put("pickup", pickup);
        map.put("destination", dest);
        map.put("status", status);
        map.put("date", new Date());
        return map;
    }

    @GetMapping("/fleet-performance")
    public Map<String, Object> getFleetPerformance() {
        Map<String, Object> performance = new HashMap<>();
        List<Vehicle> allVehicles = vehicleRepository.findAll();
        
        if (allVehicles.isEmpty()) {
            // Provide fallback demo data if DB is empty
            performance.put("labels", Arrays.asList("Electric", "Diesel", "Hybrid"));
            performance.put("efficiency", Arrays.asList(92, 70, 84));
            performance.put("uptime", Arrays.asList(99, 85, 91));
            performance.put("co2Saved", Arrays.asList(520, 0, 140));
            performance.put("topDestinations", getTopDestinationsDummy());
            return performance;
        }

        Map<String, List<Double>> typeEfficiencies = new HashMap<>();
        Map<String, Integer> typeCounts = new HashMap<>();
        Map<String, Integer> typeActive = new HashMap<>();

        for (Vehicle v : allVehicles) {
            String type = (v.getType() != null && !v.getType().isEmpty()) ? v.getType() : "Standard";
            typeCounts.put(type, typeCounts.getOrDefault(type, 0) + 1);
            
            if (v.getStatus() == VehicleStatus.IN_USE || v.getStatus() == VehicleStatus.AVAILABLE) {
                typeActive.put(type, typeActive.getOrDefault(type, 0) + 1);
            }

            double health = (v.getEngineHealth() != null) ? v.getEngineHealth() : 85.0;
            double energy = (v.getBatteryLevel() != null) ? v.getBatteryLevel() : (v.getFuelLevel() != null ? v.getFuelLevel() : 70.0);
            double efficiency = (health + energy) / 2.0;
            typeEfficiencies.computeIfAbsent(type, k -> new ArrayList<>()).add(efficiency);
        }

        List<String> labels = new ArrayList<>(typeCounts.keySet());
        List<Integer> efficiencies = new ArrayList<>();
        List<Integer> uptimes = new ArrayList<>();
        List<Integer> co2SavedList = new ArrayList<>();

        for (String label : labels) {
            double avgEff = typeEfficiencies.get(label).stream().mapToDouble(d -> d).average().orElse(0);
            efficiencies.add((int) avgEff);
            
            double uptime = (double) typeActive.getOrDefault(label, 0) / typeCounts.get(label) * 100;
            uptimes.add((int) uptime);
            
            if ("EV".equalsIgnoreCase(label) || "Electric".equalsIgnoreCase(label)) {
                co2SavedList.add(typeCounts.get(label) * 18);
            } else if ("Hybrid".equalsIgnoreCase(label)) {
                co2SavedList.add(typeCounts.get(label) * 6);
            } else {
                co2SavedList.add(0);
            }
        }

        performance.put("labels", labels);
        performance.put("efficiency", efficiencies);
        performance.put("uptime", uptimes);
        performance.put("co2Saved", co2SavedList);
        performance.put("topDestinations", getTopDestinationsDummy()); // Still dummy as we don't have location stats yet
        
        return performance;
    }

    private List<Map<String, Object>> getTopDestinationsDummy() {
        List<Map<String, Object>> dests = new ArrayList<>();
        dests.add(Map.of("name", "Delhi Airport", "count", 54));
        dests.add(Map.of("name", "Gurugram Cyber Hub", "count", 38));
        dests.add(Map.of("name", "Noida Sector 62", "count", 21));
        return dests;
    }
}
