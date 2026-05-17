package com.example.neuro.controller;

import com.example.neuro.services.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @GetMapping("/availability")
    public List<Map<String, Object>> getAvailabilityPrediction() {
        return predictionService.predictAvailability();
    }

    @GetMapping("/wait-time")
    public ResponseEntity<Map<String, Object>> getWaitTime(@RequestParam(defaultValue = "Current Location") String location) {
        return ResponseEntity.ok(predictionService.getWaitTimePrediction(location));
    }
}
