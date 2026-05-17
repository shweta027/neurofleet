package com.example.neuro.controller;

import com.example.neuro.model.MaintenanceRecord;
import com.example.neuro.model.MaintenanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
@CrossOrigin(origins = "*")
public class MaintenanceController {

    @Autowired
    private MaintenanceRepository maintenanceRepository;

    @GetMapping
    public List<MaintenanceRecord> getAllRecords() {
        return maintenanceRepository.findAll();
    }

    @PostMapping("/schedule")
    public MaintenanceRecord scheduleMaintenance(@RequestBody MaintenanceRecord record) {
        if (record.getStatus() == null) {
            record.setStatus(MaintenanceRecord.MaintenanceStatus.SCHEDULED);
        }
        return maintenanceRepository.save(record);
    }

    @PutMapping("/{id}/complete")
    public MaintenanceRecord completeMaintenance(@PathVariable Long id, @RequestParam Double cost) {
        MaintenanceRecord record = maintenanceRepository.findById(id).orElseThrow();
        record.setStatus(MaintenanceRecord.MaintenanceStatus.COMPLETED);
        record.setCost(cost);
        record.setCompletedDate(java.time.LocalDate.now());
        return maintenanceRepository.save(record);
    }
}
