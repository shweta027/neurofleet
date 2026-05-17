package com.example.neuro.services;

import com.example.neuro.model.User;
import com.example.neuro.model.UserRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfWriter;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@Service
public class ExportService {

    @Autowired
    private UserRepository userRepository;

    public ByteArrayInputStream exportUsersToPdf() {
        List<User> users = userRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, out);

        document.open();
        Font fontTitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
        fontTitle.setSize(18);

        Paragraph paragraph = new Paragraph("NeuroFleet User Report", fontTitle);
        paragraph.setAlignment(Paragraph.ALIGN_CENTER);
        document.add(paragraph);

        document.add(new Paragraph(" ")); // Spacer

        for (User user : users) {
            document.add(new Paragraph("Name: " + user.getName()));
            document.add(new Paragraph("Email: " + user.getEmail()));
            document.add(new Paragraph("Role: " + user.getRole()));
            document.add(new Paragraph("--------------------------------------------------"));
        }

        document.close();
        return new ByteArrayInputStream(out.toByteArray());
    }

    public ByteArrayInputStream exportUsersToCsv() {
        List<User> users = userRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try (CSVPrinter printer = new CSVPrinter(new PrintWriter(out), CSVFormat.DEFAULT.withHeader("ID", "Name", "Email", "Role"))) {
            for (User user : users) {
                printer.printRecord(user.getId(), user.getName(), user.getEmail(), user.getRole());
            }
            printer.flush();
        } catch (IOException e) {
            throw new RuntimeException("Fail to export data to CSV file: " + e.getMessage());
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
    @Autowired
    private PredictionService predictionService;

    public ByteArrayInputStream exportPredictionsToCsv() {
        java.util.List<java.util.Map<String, Object>> predictions = predictionService.predictAvailability();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try (CSVPrinter printer = new CSVPrinter(new PrintWriter(out), CSVFormat.DEFAULT.withHeader("Time", "Label", "Predicted Available", "Demand Forecast"))) {
            for (java.util.Map<String, Object> p : predictions) {
                printer.printRecord(p.get("time"), p.get("label"), p.get("availableVehicles"), p.get("demandForecast"));
            }
            printer.flush();
        } catch (IOException e) {
            throw new RuntimeException("Fail to export predictions to CSV file: " + e.getMessage());
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
