package com.example.neuro.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "wallet_transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private double amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type; // CREDIT, DEBIT

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionPurpose purpose; // ADD_FUNDS, TRIP_PAYMENT, REFUND, CASHBACK

    private String referenceId; // e.g. Trip ID, Razorpay Payment ID, or Gateway Refund ID

    private LocalDateTime createdAt;

    public enum TransactionType {
        CREDIT, DEBIT
    }

    public enum TransactionPurpose {
        ADD_FUNDS, TRIP_PAYMENT, REFUND, CASHBACK
    }

    public Transaction() {
        this.createdAt = LocalDateTime.now();
    }

    public Transaction(User user, double amount, TransactionType type, TransactionPurpose purpose, String referenceId) {
        this.user = user;
        this.amount = amount;
        this.type = type;
        this.purpose = purpose;
        this.referenceId = referenceId;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public TransactionType getType() { return type; }
    public void setType(TransactionType type) { this.type = type; }

    public TransactionPurpose getPurpose() { return purpose; }
    public void setPurpose(TransactionPurpose purpose) { this.purpose = purpose; }

    public String getReferenceId() { return referenceId; }
    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
