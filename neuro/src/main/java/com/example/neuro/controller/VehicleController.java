package com.example.neuro.controller;

import java.util.List;
import java.util.Optional;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.neuro.model.Vehicle;
import com.example.neuro.model.VehicleRepository;
import com.example.neuro.model.VehicleStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;

@RestController
@RequestMapping("/api/vehicles")
@CrossOrigin(origins = "*")
public class VehicleController {
    

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @GetMapping
    public List<Vehicle> getAllVehicles(){
        return vehicleRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vehicle> getVehicleById(@PathVariable Long id){
        Optional<Vehicle> vehicle = vehicleRepository.findById(id);
        return vehicle.map(ResponseEntity::ok).orElseGet(()->ResponseEntity.notFound().build());
    }


    @PostMapping
    public Vehicle addVehicle(@RequestBody Vehicle vehicle){
        if (vehicle.getStatus() == null) {
            vehicle.setStatus(VehicleStatus.AVAILABLE);
        }
        return vehicleRepository.save(vehicle);
    }


 @PutMapping("/{id}")
    public ResponseEntity<Vehicle> updateVehicle(@PathVariable Long id, @RequestBody Vehicle vehicleDetails) {
        Optional<Vehicle> optionalVehicle = vehicleRepository.findById(id);

        if (optionalVehicle.isPresent()) {
            Vehicle existingVehicle = optionalVehicle.get();
            
            if (vehicleDetails.getName() != null) existingVehicle.setName(vehicleDetails.getName());
            if (vehicleDetails.getType() != null) existingVehicle.setType(vehicleDetails.getType());
            if (vehicleDetails.getStatus() != null) existingVehicle.setStatus(vehicleDetails.getStatus());
            if (vehicleDetails.getCurrentLocation() != null) existingVehicle.setCurrentLocation(vehicleDetails.getCurrentLocation());
            
            if (vehicleDetails.getBatteryLevel() != null) existingVehicle.setBatteryLevel(vehicleDetails.getBatteryLevel());
            if (vehicleDetails.getFuelLevel() != null) existingVehicle.setFuelLevel(vehicleDetails.getFuelLevel());
            if (vehicleDetails.getSpeed() != null) existingVehicle.setSpeed(vehicleDetails.getSpeed());
            if (vehicleDetails.getEngineHealth() != null) existingVehicle.setEngineHealth(vehicleDetails.getEngineHealth());
            if (vehicleDetails.getMileage() != null) existingVehicle.setMileage(vehicleDetails.getMileage());
            
            if (vehicleDetails.getLicensePlate() != null) existingVehicle.setLicensePlate(vehicleDetails.getLicensePlate());
            if (vehicleDetails.getDriverId() != null) existingVehicle.setDriverId(vehicleDetails.getDriverId());
            if (vehicleDetails.getRatekm() != null) existingVehicle.setRatekm(vehicleDetails.getRatekm());
            
            if (vehicleDetails.getRating() != 0.0f) existingVehicle.setRating(vehicleDetails.getRating());

            Vehicle updatedVehicle = vehicleRepository.save(existingVehicle);
            return ResponseEntity.ok(updatedVehicle);
        } else {
            return ResponseEntity.notFound().build();
        }
    }


    @GetMapping("/search")
    public List<Vehicle> searchVehicles(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) VehicleStatus status,
            @RequestParam(required = false) Integer minBattery) {
        
        if (name != null) return vehicleRepository.findByNameContainingIgnoreCase(name);
        if (type != null) return vehicleRepository.findByType(type);
        if (status != null) return vehicleRepository.findByStatus(status);
        if (minBattery != null) return vehicleRepository.findByBatteryLevelGreaterThan(minBattery);
        
        return vehicleRepository.findAll();
    }

    @PutMapping("/{id}/location")
    public ResponseEntity<Vehicle> updateLocation(@PathVariable Long id, @RequestBody Map<String, Double> coords) {
        return vehicleRepository.findById(id).map(vehicle -> {
            vehicle.setLatitude(coords.get("latitude"));
            vehicle.setLongitude(coords.get("longitude"));
            Vehicle saved = vehicleRepository.save(vehicle);
            
            // Broadcast live update
            messagingTemplate.convertAndSend("/topic/location", saved);
            
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/active-streams")
    public List<Vehicle> getActiveStreams() {
        return vehicleRepository.findByStatus(VehicleStatus.IN_USE);
    }
}
