package com.example.neuro.controller;

import com.example.neuro.services.DriverAssignmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/assignments")
@CrossOrigin(origins = "*")
public class AssignmentController {

    @Autowired
    private DriverAssignmentService assignmentService;

    @PostMapping("/run")
    public ResponseEntity<?> runAutoAssignment() {
        assignmentService.autoAssignDrivers();
        return ResponseEntity.ok(Map.of("message", "Automated driver assignment process triggered successfully."));
    }

    @GetMapping("/status")
    public ResponseEntity<?> getAssignmentSystemStatus() {
        // You could add more detailed status here
        return ResponseEntity.ok(Map.of(
            "active", true,
            "interval", "30 seconds"
        ));
    }
}
