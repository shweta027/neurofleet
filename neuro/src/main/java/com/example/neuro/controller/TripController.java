package com.example.neuro.controller;

import com.example.neuro.model.Trip;
import com.example.neuro.services.TripService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import com.example.neuro.services.ETAService;

import com.example.neuro.model.User;
import com.example.neuro.model.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    @Autowired
    private TripService tripService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.example.neuro.services.DriverAssignmentService assignmentService;

    @GetMapping
    public List<Trip> getAllTrips() {
        return tripService.getAllTrips();
    }

    @GetMapping("/my")
    public ResponseEntity<List<Trip>> getMyTrips(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(user -> ResponseEntity.ok(tripService.getTripsByCustomer(user)))
                .orElse(ResponseEntity.status(401).build());
    }

    @PostMapping
    public ResponseEntity<Trip> createTrip(@RequestBody Trip trip, Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email).map(user -> {
            trip.setCustomer(user);
            return ResponseEntity.ok(tripService.createTrip(trip));
        }).orElse(ResponseEntity.status(401).build());
    }

    @Autowired
    private com.example.neuro.model.TripRepository tripRepository;

    @PatchMapping("/{id}/status")
    public ResponseEntity<Trip> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate) {
        return tripRepository.findById(id).map(trip -> {
            String newStatus = statusUpdate.get("status");
            trip.setStatus(Trip.TripStatus.valueOf(newStatus));
            if (newStatus.equals("DRIVER_ASSIGNED")) {
                trip.setAssignedAt(java.time.LocalDateTime.now());
            }
            return ResponseEntity.ok(tripRepository.save(trip));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/auto-assign")
    public Map<String, String> autoAssign() {
        assignmentService.autoAssignDrivers();
        return Map.of("message", "Auto-assignment process completed successfully");
    }

    @Autowired
    private ETAService etaService;

    @GetMapping("/predict-eta")
    public Map<String, Object> predictEta(
            @RequestParam double lat1, @RequestParam double lng1,
            @RequestParam double lat2, @RequestParam double lng2,
            @RequestParam(defaultValue = "0.2") double traffic) {
        return etaService.predictETA(lat1, lng1, lat2, lng2, traffic);
    }
}
