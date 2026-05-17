package com.example.neuro.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    private double baseFare;
    private double distanceFare;
    private double timeCharge;
    private double surgeMultiplier;
    private double totalFare;
    private double gst;
    private double discount;
    private double finalAmount;
    private String paymentMethod; // WALLET, GATEWAY
    private LocalDateTime createdAt;

    public Invoice() {
        this.createdAt = LocalDateTime.now();
    }

    public Invoice(Trip trip, User customer, double baseFare, double distanceFare, double timeCharge,
                   double surgeMultiplier, double totalFare, double gst, double discount, double finalAmount, String paymentMethod) {
        this.trip = trip;
        this.customer = customer;
        this.baseFare = baseFare;
        this.distanceFare = distanceFare;
        this.timeCharge = timeCharge;
        this.surgeMultiplier = surgeMultiplier;
        this.totalFare = totalFare;
        this.gst = gst;
        this.discount = discount;
        this.finalAmount = finalAmount;
        this.paymentMethod = paymentMethod;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Trip getTrip() { return trip; }
    public void setTrip(Trip trip) { this.trip = trip; }

    public User getCustomer() { return customer; }
    public void setCustomer(User customer) { this.customer = customer; }

    public double getBaseFare() { return baseFare; }
    public void setBaseFare(double baseFare) { this.baseFare = baseFare; }

    public double getDistanceFare() { return distanceFare; }
    public void setDistanceFare(double distanceFare) { this.distanceFare = distanceFare; }

    public double getTimeCharge() { return timeCharge; }
    public void setTimeCharge(double timeCharge) { this.timeCharge = timeCharge; }

    public double getSurgeMultiplier() { return surgeMultiplier; }
    public void setSurgeMultiplier(double surgeMultiplier) { this.surgeMultiplier = surgeMultiplier; }

    public double getTotalFare() { return totalFare; }
    public void setTotalFare(double totalFare) { this.totalFare = totalFare; }

    public double getGst() { return gst; }
    public void setGst(double gst) { this.gst = gst; }

    public double getDiscount() { return discount; }
    public void setDiscount(double discount) { this.discount = discount; }

    public double getFinalAmount() { return finalAmount; }
    public void setFinalAmount(double finalAmount) { this.finalAmount = finalAmount; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
