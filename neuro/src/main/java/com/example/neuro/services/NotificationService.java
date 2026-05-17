package com.example.neuro.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void sendNotification(String title, String message) {
        NotificationPayload payload = new NotificationPayload(title, message);
        messagingTemplate.convertAndSend("/topic/alerts", payload);
    }

    public static class NotificationPayload {
        private String title;
        private String message;
        private long timestamp;

        public NotificationPayload(String title, String message) {
            this.title = title;
            this.message = message;
            this.timestamp = System.currentTimeMillis();
        }

        public String getTitle() { return title; }
        public String getMessage() { return message; }
        public long getTimestamp() { return timestamp; }
    }
}
