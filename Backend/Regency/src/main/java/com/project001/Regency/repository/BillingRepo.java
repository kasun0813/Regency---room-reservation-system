package com.project001.Regency.repository;

import com.project001.Regency.model.Billing;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BillingRepo extends JpaRepository<Billing, Long> {

    Optional<Billing> findByBookingId(Long bookingId);

    List<Billing> findByUserIdOrderByIdDesc(Long userId);
}
