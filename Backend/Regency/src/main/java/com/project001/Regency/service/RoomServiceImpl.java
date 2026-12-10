package com.project001.Regency.service;

import com.project001.Regency.model.Room;
import com.project001.Regency.repository.RoomsRepo;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class RoomServiceImpl {

    private final RoomsRepo roomRepository;

    public RoomServiceImpl(RoomsRepo roomRepository) {
        this.roomRepository = roomRepository;
    }

    public Room addRoom(Room room) {
        if (room.getRoomNumber() == null || room.getRoomNumber().isBlank()) {
            throw new RuntimeException("Room number is required");
        }
        boolean exists = roomRepository.findAll().stream()
                .anyMatch(r -> r.getRoomNumber().equalsIgnoreCase(room.getRoomNumber()));
        if (exists) {
            throw new RuntimeException("Room number already exists");
        }
        return roomRepository.save(room);
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Room not found"));
    }

    public Room updateRoom(Long id, Room updatedRoom) {
        Room existingRoom = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        existingRoom.setRoomNumber(updatedRoom.getRoomNumber());
        existingRoom.setRoomType(updatedRoom.getRoomType());
        existingRoom.setCapacity(updatedRoom.getCapacity());
        existingRoom.setPricePerNight(updatedRoom.getPricePerNight());
        existingRoom.setDescription(updatedRoom.getDescription());
        existingRoom.setAvailable(updatedRoom.isAvailable());
        if (updatedRoom.getImageUrls() != null && !updatedRoom.getImageUrls().isEmpty()) {
            existingRoom.setImageUrls(updatedRoom.getImageUrls());
        }
        return roomRepository.save(existingRoom);
    }

    public void deleteRoom(Long id) {
        roomRepository.deleteById(id);
    }
}
