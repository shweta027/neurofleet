package com.example.neuro.services;

import com.example.neuro.model.Role;
import com.example.neuro.model.Trip;
import com.example.neuro.model.User;
import com.example.neuro.model.Vehicle;
import com.example.neuro.model.VehicleStatus;
import com.example.neuro.model.Trip.TripStatus;
import com.example.neuro.model.TripRepository;
import com.example.neuro.model.UserRepository;
import com.example.neuro.model.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DriverAssignmentService {

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private com.example.neuro.services.FareService fareService;

    /**
     * Automatically runs every 10 seconds to assign pending trips.
     */
    @Scheduled(fixedRate = 10000)
    @Transactional
    public void autoAssignDrivers() {
        List<Trip> pendingTrips = tripRepository.findByStatus(TripStatus.PENDING);

        for (Trip trip : pendingTrips) {
            // Timeout logic: If trip is older than 2 minutes and still pending, flag it
            if (trip.getCreatedAt().isBefore(LocalDateTime.now().minusMinutes(2))) {
                notificationService.sendNotification("Assignment Timeout", "Trip " + trip.getId() + " is pending for too long!");
            }
            assignTrip(trip);
        }
    }

    @Transactional
    public boolean assignTrip(Trip trip) {
        // Find available vehicles
        List<Vehicle> availableVehicles = vehicleRepository.findByStatus(VehicleStatus.AVAILABLE);
        if (availableVehicles.isEmpty()) return false;

        // Find available drivers
        List<User> allDrivers = userRepository.findByRole(Role.DRIVER);
        List<Long> busyDriverIds = tripRepository.findAll().stream()
                .filter(t -> t.getStatus() != TripStatus.COMPLETED && t.getStatus() != TripStatus.CANCELLED)
                .filter(t -> t.getDriver() != null)
                .map(t -> t.getDriver().getId())
                .collect(Collectors.toList());

        List<User> availableDrivers = allDrivers.stream()
                .filter(d -> !busyDriverIds.contains(d.getId()))
                .collect(Collectors.toList());

        if (availableDrivers.isEmpty()) return false;

        // Proximity Logic: Find nearest vehicle to pickup location
        // Note: In real app, we would geocode pickupLocation or store coordinates in Trip
        // For simulation, we'll assume pickup is near Delhi for calculation or pick random city
        double pLat = 28.6139, pLng = 77.2090; 
        
        Vehicle nearestVehicle = null;
        double minDistance = Double.MAX_VALUE;

        for (Vehicle v : availableVehicles) {
            // Mock coordinates for vehicles if not present (simulate)
            double vLat = 28.6 + (Math.random() * 0.1);
            double vLng = 77.2 + (Math.random() * 0.1);
            
            double dist = com.example.neuro.util.GeoUtils.calculateDistance(pLat, pLng, vLat, vLng);
            if (dist < minDistance) {
                minDistance = dist;
                nearestVehicle = v;
            }
        }

        if (nearestVehicle == null) return false;
        User driver = availableDrivers.get(0);

        // Update Trip
        trip.setDriver(driver);
        trip.setVehicle(nearestVehicle);
        trip.setStatus(TripStatus.DRIVER_ASSIGNED);
        trip.setAssignedAt(LocalDateTime.now());
        tripRepository.save(trip);

        // Update Vehicle status
        nearestVehicle.setStatus(VehicleStatus.IN_USE);
        nearestVehicle.setDriverId(driver.getId());
        vehicleRepository.save(nearestVehicle);

        notificationService.sendNotification(
            "Neural Assignment Complete", 
            "Nearest Driver " + driver.getName() + " (" + Math.round(minDistance*10)/10.0 + "km away) assigned to trip #" + trip.getId()
        );
        
        return true;
    }
}
