package com.example.neuro.model;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByTripId(Long tripId);
    List<Invoice> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
}
