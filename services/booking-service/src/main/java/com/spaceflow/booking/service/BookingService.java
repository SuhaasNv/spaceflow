package com.spaceflow.booking.service;

import com.spaceflow.booking.domain.BookingRecord;
import com.spaceflow.booking.domain.BookingRepository;
import com.spaceflow.booking.domain.Space;
import com.spaceflow.booking.domain.SpaceRepository;
import com.spaceflow.booking.dto.AvailabilityResponse;
import com.spaceflow.booking.dto.Booking;
import com.spaceflow.booking.dto.BookingRequest;
import com.spaceflow.booking.dto.BookingUpdateRequest;
import com.spaceflow.booking.exception.BookingConflictException;
import com.spaceflow.booking.exception.BookingNotFoundException;
import com.spaceflow.booking.exception.SpaceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SpaceRepository spaceRepository;

    public BookingService(BookingRepository bookingRepository, SpaceRepository spaceRepository) {
        this.bookingRepository = bookingRepository;
        this.spaceRepository = spaceRepository;
    }

    @Transactional
    public Booking createBooking(BookingRequest request, String ownerReference, String orgId) {
        // Validate space exists
        Space space = spaceRepository.findById(request.getSpaceId())
                .orElseThrow(() -> new SpaceNotFoundException(request.getSpaceId()));

        if (!Boolean.TRUE.equals(space.getActive())) {
            throw new SpaceNotFoundException(request.getSpaceId());
        }

        // Check for conflicts
        List<BookingRecord> conflicts = bookingRepository.findConflicting(
                request.getSpaceId(), request.getStartTime(), request.getEndTime());

        if (!conflicts.isEmpty()) {
            throw new BookingConflictException(
                    "Space " + request.getSpaceId() + " is not available for the requested time slot.");
        }

        BookingRecord record = new BookingRecord();
        record.setId(UUID.randomUUID().toString());
        record.setSpaceId(request.getSpaceId());
        record.setOwnerReference(ownerReference);
        record.setOrgId(orgId);
        record.setStartTime(request.getStartTime());
        record.setEndTime(request.getEndTime());
        record.setPurpose(request.getPurpose());
        record.setAttendeeCount(request.getAttendeeCount());
        record.setStatus("confirmed");
        record.setCreatedAt(OffsetDateTime.now());
        record.setUpdatedAt(OffsetDateTime.now());

        bookingRepository.save(record);
        return toDto(record);
    }

    public List<Booking> getMyBookings(String ownerReference) {
        return bookingRepository.findByOwnerReferenceOrderByStartTimeDesc(ownerReference)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public List<Booking> getBookingsForSpace(String spaceId, OffsetDateTime from, OffsetDateTime to) {
        return bookingRepository.findBySpaceIdAndStartTimeBetweenOrderByStartTimeAsc(spaceId, from, to)
                .stream()
                .filter(b -> !"cancelled".equals(b.getStatus()))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public Booking updateBooking(String bookingId, BookingUpdateRequest request, String ownerReference) {
        BookingRecord record = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        if (!record.getOwnerReference().equals(ownerReference)) {
            throw new com.spaceflow.booking.exception.PermissionDeniedException(bookingId);
        }

        if ("cancelled".equals(record.getStatus())) {
            throw new com.spaceflow.booking.exception.BookingStateException(
                    "Booking " + bookingId + " has already been cancelled.");
        }

        OffsetDateTime newStart = request.getStartTime() != null ? request.getStartTime() : record.getStartTime();
        OffsetDateTime newEnd = request.getEndTime() != null ? request.getEndTime() : record.getEndTime();

        // Check conflicts excluding this booking
        List<BookingRecord> conflicts = bookingRepository.findConflicting(record.getSpaceId(), newStart, newEnd)
                .stream()
                .filter(b -> !b.getId().equals(bookingId))
                .toList();

        if (!conflicts.isEmpty()) {
            throw new BookingConflictException(
                    "Space " + record.getSpaceId() + " is not available for the updated time slot.");
        }

        record.setStartTime(newStart);
        record.setEndTime(newEnd);
        if (request.getPurpose() != null) record.setPurpose(request.getPurpose());
        if (request.getAttendeeCount() != null) record.setAttendeeCount(request.getAttendeeCount());
        record.setUpdatedAt(OffsetDateTime.now());

        bookingRepository.save(record);
        return toDto(record);
    }

    @Transactional
    public void cancelBooking(String bookingId, String ownerReference) {
        BookingRecord record = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        if (!record.getOwnerReference().equals(ownerReference)) {
            throw new com.spaceflow.booking.exception.PermissionDeniedException(bookingId);
        }

        record.setStatus("cancelled");
        record.setUpdatedAt(OffsetDateTime.now());
        bookingRepository.save(record);
    }

    public AvailabilityResponse checkAvailability(String spaceId, OffsetDateTime startTime, OffsetDateTime endTime) {
        if (spaceRepository.findById(spaceId).isEmpty()) {
            throw new SpaceNotFoundException(spaceId);
        }

        List<BookingRecord> conflicts = bookingRepository.findConflicting(spaceId, startTime, endTime);

        AvailabilityResponse response = new AvailabilityResponse();
        response.setSpaceId(spaceId);
        response.setAvailable(conflicts.isEmpty());
        response.setConflictCount(conflicts.size());
        return response;
    }

    private Booking toDto(BookingRecord record) {
        Booking dto = new Booking();
        dto.setBookingId(record.getId());
        dto.setSpaceId(record.getSpaceId());
        spaceRepository.findById(record.getSpaceId())
                .ifPresent(s -> dto.setSpaceName(s.getName()));
        dto.setOwnerReference(record.getOwnerReference());
        dto.setStartTime(record.getStartTime());
        dto.setEndTime(record.getEndTime());
        dto.setPurpose(record.getPurpose());
        dto.setAttendeeCount(record.getAttendeeCount());
        dto.setStatus(record.getStatus());
        dto.setCreatedAt(record.getCreatedAt());
        dto.setUpdatedAt(record.getUpdatedAt());
        return dto;
    }
}
