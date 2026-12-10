package com.project001.Regency.controller;

import com.project001.Regency.model.Billing;
import com.project001.Regency.model.Booking;
import com.project001.Regency.model.User;
import com.project001.Regency.repository.UsersRepo;
import com.project001.Regency.service.BillingServiceImpl;
import com.project001.Regency.service.BookingServiceImpl;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/billings")
public class BillingController {

    private final BillingServiceImpl billingService;
    private final BookingServiceImpl bookingService;
    private final UsersRepo usersRepo;

    public BillingController(BillingServiceImpl billingService, BookingServiceImpl bookingService, UsersRepo usersRepo) {
        this.billingService = billingService;
        this.bookingService = bookingService;
        this.usersRepo = usersRepo;
    }

    @PostMapping
    public Billing addBilling(@RequestBody Billing billing, Authentication authentication) {
        User user = usersRepo.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Booking booking = bookingService.getBookingById(billing.getBookingId());
        String ownerId = booking.getUserId() == null ? String.valueOf(user.getId()) : booking.getUserId();
        if (!"ADMIN".equals(user.getRole()) && !ownerId.equals(String.valueOf(user.getId()))) {
            throw new RuntimeException("Booking does not belong to you");
        }
        billing.setUserId(Long.valueOf(ownerId));
        return billingService.addBilling(billing);
    }

    @GetMapping
    public List<Billing> getAllBillings() {
        return billingService.getAllBillings();
    }

    @GetMapping("/my")
    public List<Billing> getMyBillings(Authentication authentication) {
        User user = usersRepo.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return billingService.getBillingsByUser(user.getId());
    }

    @GetMapping("/booking/{bookingId}")
    public Billing getBillingByBookingId(@PathVariable Long bookingId) {
        return billingService.getBillingByBookingId(bookingId);
    }

    @PutMapping("/{id}/status")
    public Billing updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return billingService.updateStatus(id, body.get("status"));
    }

    @DeleteMapping("/{id}")
    public void deleteBilling(@PathVariable Long id) {
        billingService.deleteBilling(id);
    }
}
