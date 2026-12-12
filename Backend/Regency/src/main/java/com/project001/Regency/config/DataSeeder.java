package com.project001.Regency.config;

import com.project001.Regency.model.Room;
import com.project001.Regency.model.User;
import com.project001.Regency.repository.RoomsRepo;
import com.project001.Regency.repository.UsersRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String ADMIN_EMAIL = "admin@regency.com";

    private final UsersRepo usersRepo;
    private final RoomsRepo roomsRepo;
    private final BCryptPasswordEncoder passwordEncoder;
    private final String adminPassword;

    public DataSeeder(UsersRepo usersRepo,
                      RoomsRepo roomsRepo,
                      BCryptPasswordEncoder passwordEncoder,
                      @Value("${ADMIN_PASSWORD:}") String adminPassword) {
        this.usersRepo = usersRepo;
        this.roomsRepo = roomsRepo;
        this.passwordEncoder = passwordEncoder;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        seedAdmin();
        seedRooms();
    }

    private void seedAdmin() {
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("ADMIN_PASSWORD is not set - skipping admin account setup.");
            return;
        }

        usersRepo.findByEmail(ADMIN_EMAIL).ifPresentOrElse(
                admin -> {
                    // Keep the existing admin's password in sync with ADMIN_PASSWORD
                    if (!passwordEncoder.matches(adminPassword, admin.getPassword())) {
                        admin.setPassword(passwordEncoder.encode(adminPassword));
                        usersRepo.save(admin);
                        log.info("Admin password updated from ADMIN_PASSWORD.");
                    }
                },
                () -> {
                    User admin = new User();
                    admin.setFirstName("Hotel");
                    admin.setLastName("Admin");
                    admin.setEmail(ADMIN_EMAIL);
                    admin.setPassword(passwordEncoder.encode(adminPassword));
                    admin.setRole("ADMIN");
                    admin.setRegistrationAt(LocalDateTime.now());
                    usersRepo.save(admin);
                    log.info("Admin account created.");
                }
        );
    }

    private void seedRooms() {
        if (roomsRepo.count() > 0) {
            return;
        }
        roomsRepo.save(new Room("101", "Single", 12000, 1, true,
                "A calm single room with a garden view, work desk and rain shower.",
                new ArrayList<>(List.of("assets/images/9.jpg"))));
        roomsRepo.save(new Room("102", "Single", 14000, 1, true,
                "Warm wooden interiors, a plush queen bed and a private balcony.",
                new ArrayList<>(List.of("assets/images/7.jpg"))));
        roomsRepo.save(new Room("201", "Double", 22000, 2, true,
                "Spacious double room with two beds, a lounge corner and city lights.",
                new ArrayList<>(List.of("assets/images/5.jpg"))));
        roomsRepo.save(new Room("202", "Double", 24000, 2, true,
                "Modern double room with soft lighting and a deep soaking tub.",
                new ArrayList<>(List.of("assets/images/8.jpg"))));
        roomsRepo.save(new Room("301", "Deluxe", 38000, 3, true,
                "Floor-to-ceiling windows facing the mountains, king bed and sitting area.",
                new ArrayList<>(List.of("assets/images/6.jpg"))));
        roomsRepo.save(new Room("302", "Deluxe", 45000, 4, true,
                "Our signature suite with an ocean-view bathtub and private terrace.",
                new ArrayList<>(List.of("assets/images/12.jpg"))));
    }
}