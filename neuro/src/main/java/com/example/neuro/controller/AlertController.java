package com.example.neuro.controller;

import com.example.neuro.model.Alert;
import com.example.neuro.model.AlertRepository;
import com.example.neuro.services.EmailService;
import com.example.neuro.services.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
@CrossOrigin(origins = "*")
public class AlertController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AlertRepository alertRepository;

    @GetMapping
    public List<Alert> getAllAlerts() {
        return alertRepository.findAllByOrderByTimestampDesc();
    }

    @PostMapping("/trigger")
    public Alert triggerAlert(@RequestBody Map<String, String> request) {
        String title = request.getOrDefault("title", "System Alert");
        String message = request.getOrDefault("message", "A new alert has been triggered.");
        String email = request.get("email");
        String sender = request.getOrDefault("sender", "Admin");

        // 1. Save to Database
        Alert alert = new Alert(title, message, sender);
        alert = alertRepository.save(alert);

        // 2. Send Push Notification (Real-time)
        notificationService.sendNotification(title, message);

        // 3. Send Email
        if (email != null && !email.isEmpty()) {
            emailService.sendEmailAlert(email, title, message);
        }

        return alert;
    }
}
