package com.example.neuro.controller;
import com.example.neuro.model.UserRepository;
import com.example.neuro.model.Vehicle;
import com.example.neuro.model.VehicleRepository;
import com.example.neuro.model.VehicleStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.HttpStatus;
import com.example.neuro.DTO.AuthRequest;
import com.example.neuro.DTO.AuthResponse;
import com.example.neuro.model.Role;
import com.example.neuro.model.SignupRequest;
import com.example.neuro.model.User;
import com.example.neuro.security.JwtUtil;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AuthenticationManager authenticationManager;

    @jakarta.annotation.PostConstruct
    public void initDemoUsers() {
        try {
            if (userRepository.findByEmail("admin@neurofleet.com").isEmpty()) {
                User admin = new User();
                admin.setName("Admin Demo");
                admin.setEmail("admin@neurofleet.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(Role.ADMIN);
                userRepository.save(admin);
            }
            if (userRepository.findByEmail("driver@neurofleet.com").isEmpty()) {
                User driver = new User();
                driver.setName("Driver Demo");
                driver.setEmail("driver@neurofleet.com");
                driver.setPassword(passwordEncoder.encode("driver123"));
                driver.setRole(Role.DRIVER);
                userRepository.save(driver);
            }
            if (userRepository.findByEmail("user@neurofleet.com").isEmpty()) {
                User user = new User();
                user.setName("User Demo");
                user.setEmail("user@neurofleet.com");
                user.setPassword(passwordEncoder.encode("user123"));
                user.setRole(Role.USER);
                userRepository.save(user);
            }

            if (vehicleRepository.count() == 0) {
                Vehicle v1 = new Vehicle();
                v1.setName("Tata Nexon EV");
                v1.setLicensePlate("MH-12-NE-9023");
                v1.setType("EV");
                v1.setStatus(VehicleStatus.AVAILABLE);
                v1.setCurrentLocation("Pune");
                v1.setBatteryLevel(88);
                v1.setSpeed(45);
                v1.setEngineHealth(98);
                v1.setMileage(15);
                v1.setRatekm(12);
                v1.setRating(4.5f);
                v1.setLatitude(18.5204);
                v1.setLongitude(73.8567);
                vehicleRepository.save(v1);

                Vehicle v2 = new Vehicle();
                v2.setName("Tesla Model 3");
                v2.setLicensePlate("MH-14-TS-4412");
                v2.setType("EV");
                v2.setStatus(VehicleStatus.AVAILABLE);
                v2.setCurrentLocation("Pune Airport");
                v2.setBatteryLevel(95);
                v2.setSpeed(50);
                v2.setEngineHealth(99);
                v2.setMileage(18);
                v2.setRatekm(18);
                v2.setRating(4.8f);
                v2.setLatitude(18.5793);
                v2.setLongitude(73.9089);
                vehicleRepository.save(v2);

                Vehicle v3 = new Vehicle();
                v3.setName("Maruti Swift Dzire");
                v3.setLicensePlate("MH-12-DZ-7711");
                v3.setType("Sedan");
                v3.setStatus(VehicleStatus.AVAILABLE);
                v3.setCurrentLocation("Kalyani Nagar, Pune");
                v3.setBatteryLevel(100);
                v3.setFuelLevel(85);
                v3.setSpeed(40);
                v3.setEngineHealth(95);
                v3.setMileage(20);
                v3.setRatekm(10);
                v3.setRating(4.2f);
                v3.setLatitude(18.5484);
                v3.setLongitude(73.9023);
                vehicleRepository.save(v3);
            }
        } catch (Exception e) {
            System.err.println("Failed to initialize demo data: " + e.getMessage());
        }
    }

    @GetMapping("/welcome")
    public String welcome() {
        return "Welcome to the NeuroFleet API!";
    }

    @GetMapping("/demo-users")
    public ResponseEntity<?> getDemoUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> register(@RequestBody SignupRequest request){
        try {
            if (request.getEmail() == null || request.getEmail().isBlank()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new AuthResponse(null, null, "Email is required"));
            }
            if(userRepository.findByEmail(request.getEmail()).isPresent()){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new AuthResponse(null, null, "Email already in use"));
            }

            //creating new user
            User newUser = new User();
            newUser.setName(request.getName());
            newUser.setEmail(request.getEmail());
            newUser.setPassword(passwordEncoder.encode(request.getPassword()));
            
            String roleStr = request.getRole() != null ? request.getRole().trim().toUpperCase() : "USER";
            try {
                newUser.setRole(Role.valueOf(roleStr));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new AuthResponse(null, null, "Invalid role: " + roleStr));
            }

            userRepository.save(newUser);
            return ResponseEntity.ok(new AuthResponse(null, null, "User registered successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthResponse(null, null, "Registration failed: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.password())
            );

            if (authentication.isAuthenticated()) {
                Optional<User> user = userRepository.findByEmail(request.email());
                if (user.isPresent()) {
                    String token = jwtUtil.generateToken(user.get().getEmail(), user.get().getRole().name());
                    return ResponseEntity.ok(new AuthResponse(token, user.get().getRole(), "Login successful"));
                }
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthResponse(null, null, "Invalid credentials"));
        } catch (org.springframework.security.core.AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthResponse(null, null, "Invalid email or password"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthResponse(null, null, "Login error: " + e.getMessage()));
        }
    }
} 