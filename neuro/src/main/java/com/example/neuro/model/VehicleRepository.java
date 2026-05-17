package com.example.neuro.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByStatus(VehicleStatus status);
    List<Vehicle> findByNameContainingIgnoreCase(String name);
    List<Vehicle> findByType(String type);
    List<Vehicle> findByBatteryLevelGreaterThan(Integer level);
}