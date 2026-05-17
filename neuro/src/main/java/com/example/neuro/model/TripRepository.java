package com.example.neuro.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TripRepository extends JpaRepository<Trip, Long> {
    List<Trip> findByStatus(Trip.TripStatus status);
    List<Trip> findByCustomer(User customer);
    List<Trip> findByDriver(User driver);
}
