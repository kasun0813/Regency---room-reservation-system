package com.project001.Regency.repository;

import com.project001.Regency.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepo extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b WHERE b.roomId = :roomId " +
            "AND (b.status IS NULL OR b.status <> 'CANCELLED') " +
            "AND (:checkIn < b.checkOutDate AND :checkOut > b.checkInDate)")
    List<Booking> findConflictingBookings(Long roomId, LocalDate checkIn, LocalDate checkOut);

    List<Booking> findByUserIdOrderByIdDesc(String userId);

    List<Booking> findByUserId(String userId);
}
