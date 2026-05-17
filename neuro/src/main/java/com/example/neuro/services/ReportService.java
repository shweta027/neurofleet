package com.example.neuro.services;

import com.example.neuro.model.Trip;
import com.example.neuro.model.TripRepository;
import com.example.neuro.model.User;
import com.example.neuro.model.Vehicle;
import com.example.neuro.model.VehicleRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ReportService {

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    public ByteArrayInputStream generateFleetSummaryReport() {
        List<Trip> trips = tripRepository.findAll();
        List<Vehicle> vehicles = vehicleRepository.findAll();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, out);

        document.open();
        
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22);
        Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14);
        Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 12);

        Paragraph title = new Paragraph("NeuroFleet Operational Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(new Paragraph("Generated on: " + java.time.LocalDateTime.now().toString(), normalFont));
        document.add(new Paragraph(" "));

        // Summary Stats
        document.add(new Paragraph("Executive Summary", subTitleFont));
        document.add(new Paragraph("Total Fleet Size: " + vehicles.size(), normalFont));
        document.add(new Paragraph("Total Trips Conducted: " + trips.size(), normalFont));
        document.add(new Paragraph("Completed Trips: " + trips.stream().filter(t -> t.getStatus() == Trip.TripStatus.COMPLETED).count(), normalFont));
        document.add(new Paragraph(" "));

        // Vehicle Details
        document.add(new Paragraph("Vehicle Status Overview", subTitleFont));
        for (Vehicle v : vehicles) {
            document.add(new Paragraph(String.format("- %s (%s): %s | Battery/Fuel: %d%%", 
                v.getName(), v.getLicensePlate(), v.getStatus(), v.getBatteryLevel() != null ? v.getBatteryLevel() : v.getFuelLevel()), normalFont));
        }

        document.close();
        return new ByteArrayInputStream(out.toByteArray());
    }

    public ByteArrayInputStream generateUserActivityReport(User user) {
        List<Trip> userTrips = tripRepository.findByCustomer(user);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, out);

        document.open();
        
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20);
        Paragraph title = new Paragraph("User Activity Report: " + user.getName(), titleFont);
        document.add(title);
        document.add(new Paragraph("Email: " + user.getEmail()));
        document.add(new Paragraph(" "));

        document.add(new Paragraph("Your Trip History", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14)));
        document.add(new Paragraph(" "));

        if (userTrips.isEmpty()) {
            document.add(new Paragraph("No trips recorded yet. Start your journey with NeuroFleet today!"));
        } else {
            for (Trip trip : userTrips) {
                String date = trip.getCreatedAt() != null ? trip.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : "N/A";
                document.add(new Paragraph(String.format("[%s] From: %s | To: %s | Status: %s", 
                    date, trip.getPickupLocation(), trip.getDestination(), trip.getStatus()), FontFactory.getFont(FontFactory.HELVETICA, 11)));
            }
        }

        document.close();
        return new ByteArrayInputStream(out.toByteArray());
    }
}
