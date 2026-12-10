package com.project001.Regency.service;

import com.project001.Regency.model.Booking;
import com.project001.Regency.model.Room;
import com.project001.Regency.repository.BookingRepo;
import com.project001.Regency.repository.RoomsRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class BookingServiceImpl {

    private final BookingRepo bookingRepo;
    private final RoomsRepo roomsRepo;

    public BookingServiceImpl(BookingRepo bookingRepo, RoomsRepo roomsRepo) {
        this.bookingRepo = bookingRepo;
        this.roomsRepo = roomsRepo;
    }

    private void checkDates(Booking booking, Long ignoreId) {
        if (booking.getCheckInDate() == null || booking.getCheckOutDate() == null) {
            throw new RuntimeException("Please select check-in and check-out dates");
        }
        if (!booking.getCheckOutDate().isAfter(booking.getCheckInDate())) {
            throw new RuntimeException("Check-out must be after check-in");
        }
        List<Booking> conflicts = bookingRepo.findConflictingBookings(
                booking.getRoomId(), booking.getCheckInDate(), booking.getCheckOutDate());
        for (Booking b : conflicts) {
            if (ignoreId == null || !b.getId().equals(ignoreId)) {
                throw new RuntimeException("Room already reserved for selected dates!");
            }
        }
    }

    public Booking addBooking(Booking booking) {
        Room room = roomsRepo.findById(booking.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));
        if (!room.isAvailable()) {
            throw new RuntimeException("This room is not available right now");
        }
        if (booking.getCheckInDate() != null && booking.getCheckInDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Check-in date cannot be in the past");
        }
        if (booking.getNumberOfGuests() != null && booking.getNumberOfGuests() > room.getCapacity()) {
            throw new RuntimeException("This room allows maximum " + room.getCapacity() + " guests");
        }
        checkDates(booking, null);
        booking.setRoomType(room.getRoomType());
        booking.setDateTime(LocalDateTime.now());
        if (booking.getStatus() == null || booking.getStatus().isBlank()) {
            booking.setStatus("PENDING");
        }
        return bookingRepo.save(booking);
    }

    public List<Booking> getAllBookings() {
        return bookingRepo.findAll();
    }

    public List<Booking> getBookingsByUser(String userId) {
        return bookingRepo.findByUserIdOrderByIdDesc(userId);
    }

    public Booking getBookingById(Long id) {
        return bookingRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Booking not found"));
    }

    public Booking updateBooking(Long id, Booking updatedBooking) {
        Booking existingBooking = getBookingById(id);
        if (updatedBooking.getRoomId() != null) {
            existingBooking.setRoomId(updatedBooking.getRoomId());
            roomsRepo.findById(updatedBooking.getRoomId())
                    .ifPresent(room -> existingBooking.setRoomType(room.getRoomType()));
        }
        existingBooking.setGuestName(updatedBooking.getGuestName());
        existingBooking.setEmail(updatedBooking.getEmail());
        existingBooking.setPhone(updatedBooking.getPhone());
        existingBooking.setCheckInDate(updatedBooking.getCheckInDate());
        existingBooking.setCheckOutDate(updatedBooking.getCheckOutDate());
        existingBooking.setNumberOfGuests(updatedBooking.getNumberOfGuests());
        existingBooking.setSpecialRequest(updatedBooking.getSpecialRequest());
        if (updatedBooking.getStatus() != null) {
            existingBooking.setStatus(updatedBooking.getStatus());
        }
        if (updatedBooking.getTotalAmount() > 0) {
            existingBooking.setTotalAmount(updatedBooking.getTotalAmount());
        }
        checkDates(existingBooking, id);
        return bookingRepo.save(existingBooking);
    }

    public Booking updateStatus(Long id, String status) {
        Booking booking = getBookingById(id);
        booking.setStatus(status);
        return bookingRepo.save(booking);
    }

    public Booking getLatestBookingByUser(String userId) {
        List<Booking> bookings = bookingRepo.findByUserIdOrderByIdDesc(userId);
        return bookings.isEmpty() ? null : bookings.get(0);
    }

    public void deleteBooking(Long id) {
        bookingRepo.deleteById(id);
    }
}
