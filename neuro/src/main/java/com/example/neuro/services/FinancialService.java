package com.example.neuro.services;

import com.example.neuro.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class FinancialService {

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private TripRepository tripRepository;

    @Transactional
    public Wallet getOrCreateWallet(User user) {
        return walletRepository.findByUser(user)
                .orElseGet(() -> walletRepository.save(new Wallet(user, 0.0)));
    }

    @Transactional
    public Wallet addFunds(User user, double amount, String referenceId) {
        Wallet wallet = getOrCreateWallet(user);
        wallet.setBalance(wallet.getBalance() + amount);
        wallet.setUpdatedAt(LocalDateTime.now());
        walletRepository.save(wallet);

        Transaction transaction = new Transaction(
                user,
                amount,
                Transaction.TransactionType.CREDIT,
                Transaction.TransactionPurpose.ADD_FUNDS,
                referenceId
        );
        transactionRepository.save(transaction);
        return wallet;
    }

    @Transactional
    public Wallet deductFunds(User user, double amount, String referenceId, Transaction.TransactionPurpose purpose) {
        Wallet wallet = getOrCreateWallet(user);
        if (wallet.getBalance() < amount) {
            throw new RuntimeException("Insufficient wallet balance");
        }
        wallet.setBalance(wallet.getBalance() - amount);
        wallet.setUpdatedAt(LocalDateTime.now());
        walletRepository.save(wallet);

        Transaction transaction = new Transaction(
                user,
                amount,
                Transaction.TransactionType.DEBIT,
                purpose,
                referenceId
        );
        transactionRepository.save(transaction);
        return wallet;
    }

    @Transactional
    public Wallet refundFunds(User user, double amount, String referenceId, Transaction.TransactionPurpose purpose) {
        Wallet wallet = getOrCreateWallet(user);
        wallet.setBalance(wallet.getBalance() + amount);
        wallet.setUpdatedAt(LocalDateTime.now());
        walletRepository.save(wallet);

        Transaction transaction = new Transaction(
                user,
                amount,
                Transaction.TransactionType.CREDIT,
                purpose,
                referenceId
        );
        transactionRepository.save(transaction);
        return wallet;
    }

    public List<Transaction> getTransactions(User user) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @Transactional
    public Invoice generateInvoice(Trip trip, String paymentMethod) {
        double baseFare = trip.getBaseFare();
        double distanceFare = trip.getDistanceFare();
        double timeCharge = trip.getTimeCharge();
        double surgeMultiplier = trip.getSurgeMultiplier();
        double totalFare = trip.getTotalFare();

        // GST is 5%
        double gst = Math.round(totalFare * 0.05 * 100.0) / 100.0;
        double discount = 0.0; // Can be configured later for Cashback / Promo

        // Let's offer a 10% cashback credited to wallet if payment method is wallet!
        if ("WALLET".equalsIgnoreCase(paymentMethod)) {
            discount = 0.0; // Let's keep final amount same, but reward cashback separately
        }

        double finalAmount = Math.round((totalFare + gst - discount) * 100.0) / 100.0;

        Invoice invoice = new Invoice(
                trip,
                trip.getCustomer(),
                baseFare,
                distanceFare,
                timeCharge,
                surgeMultiplier,
                totalFare,
                gst,
                discount,
                finalAmount,
                paymentMethod
        );

        Invoice saved = invoiceRepository.save(invoice);

        // Apply cashback if WALLET payment method
        if ("WALLET".equalsIgnoreCase(paymentMethod)) {
            // Reward 5% cashback to the wallet
            double cashbackAmount = Math.round(finalAmount * 0.05 * 100.0) / 100.0;
            if (cashbackAmount > 0) {
                refundFunds(trip.getCustomer(), cashbackAmount, "cashback_trip_" + trip.getId(), Transaction.TransactionPurpose.CASHBACK);
            }
        }

        return saved;
    }

    public Optional<Invoice> getInvoiceByTripId(Long tripId) {
        return invoiceRepository.findByTripId(tripId);
    }

    public List<Invoice> getInvoices(User user) {
        return invoiceRepository.findByCustomerIdOrderByCreatedAtDesc(user.getId());
    }

    @Transactional
    public Trip cancelAndRefund(Long tripId, User user) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        if (!trip.getCustomer().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized to cancel this trip");
        }

        if (trip.getStatus() == Trip.TripStatus.COMPLETED) {
            throw new RuntimeException("Completed trips cannot be cancelled");
        }

        if (trip.getStatus() == Trip.TripStatus.CANCELLED) {
            throw new RuntimeException("Trip is already cancelled");
        }

        Trip.TripStatus originalStatus = trip.getStatus();
        trip.setStatus(Trip.TripStatus.CANCELLED);

        // Determine refund amount based on status
        double refundPercentage = 100.0;
        double cancellationFee = 0.0;

        if (originalStatus == Trip.TripStatus.DRIVER_ASSIGNED || originalStatus == Trip.TripStatus.DRIVER_ARRIVING || originalStatus == Trip.TripStatus.ONGOING) {
            // Charge Rs. 50 cancellation fee
            cancellationFee = 50.0;
            refundPercentage = Math.max(0.0, (trip.getTotalFare() - cancellationFee) / trip.getTotalFare() * 100.0);
        }

        double totalPaid = trip.getTotalFare();
        double refundAmount = Math.round((totalPaid * (refundPercentage / 100.0)) * 100.0) / 100.0;

        if (trip.getPaymentStatus() == Trip.PaymentStatus.PAID) {
            if ("WALLET".equalsIgnoreCase(trip.getPaymentMethod())) {
                // Refund to wallet
                refundFunds(user, refundAmount, "refund_trip_" + trip.getId(), Transaction.TransactionPurpose.REFUND);
                trip.setPaymentStatus(Trip.PaymentStatus.REFUNDED);
            } else {
                // Gateway refund - will be processed by controller and marked as REFUNDED
                // Here we just update payment status
                trip.setPaymentStatus(Trip.PaymentStatus.REFUNDED);
            }
        }

        return tripRepository.save(trip);
    }
}
