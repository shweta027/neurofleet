package com.example.neuro.controller;

import com.example.neuro.services.RouteOptimizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = "*")
public class RouteSuggestionController {

    @Autowired
    private RouteOptimizationService routeService;

    @GetMapping("/suggest")
    public Map<String, Object> getSuggestions(@RequestParam double sLat, @RequestParam double sLng, 
                                            @RequestParam double eLat, @RequestParam double eLng) {
        
        Map<String, Object> optimization = routeService.calculateOptimalRoute(sLat, sLng, eLat, eLng, true);
        
        if (optimization == null) {
            return Map.of("error", "Could not calculate routes");
        }

        Map<String, Object> response = new HashMap<>(optimization);
        response.put("status", "OPTIMIZED");
        response.put("fuelSavedLiters", (double) optimization.get("distanceKm") * 0.05); // Simulated logic
        response.put("timestamp", System.currentTimeMillis());
        
        return response;
    }

    @GetMapping("/traffic-status")
    public Map<String, Object> getTrafficStatus() {
        return Map.of(
            "overallCongestion", "MEDIUM",
            "activeIncidents", 14,
            "lastUpdated", new Date()
        );
    }
}
