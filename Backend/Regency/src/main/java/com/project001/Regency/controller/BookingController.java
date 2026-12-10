package com.project001.Regency.controller;

import com.project001.Regency.model.Booking;
import com.project001.Regency.model.User;
import com.project001.Regency.repository.UsersRepo;
import com.project001.Regency.service.BookingServiceImpl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingServiceImpl bookingService;
    private final UsersRepo usersRepo;

    public BookingController(BookingServiceImpl bookingService, UsersRepo usersRepo) {
        this.bookingService = bookingService;
        this.usersRepo = usersRepo;
    }

    private User currentUser(Authentication authentication) {
        return usersRepo.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public Booking addBooking(@RequestBody Booking booking, Authentication authentication) {
        User user = currentUser(authentication);
        booking.setUserId(String.valueOf(user.getId()));
        if (!"ADMIN".equals(user.getRole())) {
            booking.setStatus("PENDING");
        }
        return bookingService.addBooking(booking);
    }

    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    @GetMapping("/my")
    public List<Booking> getMyBookings(Authentication authentication) {
        User user = currentUser(authentication);
        return bookingService.getBookingsByUser(String.valueOf(user.getId()));
    }

    @GetMapping("/{id}")
    public Booking getBookingById(@PathVariable Long id) {
        return bookingService.getBookingById(id);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Booking> getLatestBookingByUser(@PathVariable String userId) {
        Booking booking = bookingService.getLatestBookingByUser(userId);
        if (booking == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(booking);
    }

    @PutMapping("/{id}")
    public Booking updateBooking(@PathVariable Long id, @RequestBody Booking booking) {
        return bookingService.updateBooking(id, booking);
    }

    @PutMapping("/{id}/status")
    public Booking updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return bookingService.updateStatus(id, body.get("status"));
    }

    @PutMapping("/{id}/cancel")
    public Booking cancelBooking(@PathVariable Long id, Authentication authentication) {
        User user = currentUser(authentication);
        Booking booking = bookingService.getBookingById(id);
        boolean owner = String.valueOf(user.getId()).equals(booking.getUserId());
        if (!owner && !"ADMIN".equals(user.getRole())) {
            throw new RuntimeException("You can only cancel your own bookings");
        }
        if ("CHECKED_IN".equals(booking.getStatus()) || "CHECKED_OUT".equals(booking.getStatus())) {
            throw new RuntimeException("This booking can no longer be cancelled");
        }
        return bookingService.updateStatus(id, "CANCELLED");
    }

    @DeleteMapping("/{id}")
    public void deleteBooking(@PathVariable Long id) {
        bookingService.deleteBooking(id);
    }
}
