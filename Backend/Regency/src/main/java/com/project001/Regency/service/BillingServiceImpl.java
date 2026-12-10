package com.project001.Regency.service;

import com.project001.Regency.model.Billing;
import com.project001.Regency.repository.BillingRepo;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BillingServiceImpl {

    private final BillingRepo billingRepo;

    public BillingServiceImpl(BillingRepo billingRepo) {
        this.billingRepo = billingRepo;
    }

    public Billing addBilling(Billing billing) {
        if (billing.getStatus() == null || billing.getStatus().isBlank()) {
            billing.setStatus("PENDING");
        }
        return billingRepo.save(billing);
    }

    public List<Billing> getAllBillings() {
        return billingRepo.findAll();
    }

    public List<Billing> getBillingsByUser(Long userId) {
        return billingRepo.findByUserIdOrderByIdDesc(userId);
    }

    public Billing getBillingByBookingId(Long bookingId) {
        return billingRepo.findByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    public Billing updateStatus(Long id, String status) {
        Billing billing = billingRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Billing not found"));
        billing.setStatus(status);
        if ("PAID".equals(status)) {
            billing.setAdvanceAmount(billing.getTotalAmount());
        }
        return billingRepo.save(billing);
    }

    public void deleteBilling(Long id) {
        billingRepo.deleteById(id);
    }
}
