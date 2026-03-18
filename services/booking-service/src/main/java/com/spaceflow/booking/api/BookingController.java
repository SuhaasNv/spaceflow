package com.spaceflow.booking.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spaceflow.booking.dto.Booking;
import com.spaceflow.booking.dto.BookingRequest;
import com.spaceflow.booking.dto.BookingUpdateRequest;
import com.spaceflow.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class BookingController {

    private final BookingService bookingService;
    private final ObjectMapper objectMapper;

    public BookingController(BookingService bookingService, ObjectMapper objectMapper) {
        this.bookingService = bookingService;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/bookings")
    public ResponseEntity<Booking> createBooking(
            @Valid @RequestBody BookingRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        String userId = extractUserId(authHeader);
        String orgId = extractOrgId(authHeader);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Booking booking = bookingService.createBooking(request, userId, orgId);
        return ResponseEntity.status(HttpStatus.CREATED).body(booking);
    }

    @GetMapping("/bookings/my")
    public ResponseEntity<List<Booking>> getMyBookings(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        String userId = extractUserId(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(bookingService.getMyBookings(userId));
    }

    @GetMapping("/bookings")
    public ResponseEntity<BookingsResponse> getBookingsForSpace(
            @RequestParam String spaceId,
            @RequestParam String startTime,
            @RequestParam String endTime) {

        OffsetDateTime from = OffsetDateTime.parse(startTime);
        OffsetDateTime to = OffsetDateTime.parse(endTime);
        List<Booking> bookings = bookingService.getBookingsForSpace(spaceId, from, to);

        BookingsResponse response = new BookingsResponse();
        response.setBookings(bookings);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/bookings/{bookingId}")
    public ResponseEntity<Booking> updateBooking(
            @PathVariable String bookingId,
            @Valid @RequestBody BookingUpdateRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        String userId = extractUserId(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(bookingService.updateBooking(bookingId, request, userId));
    }

    @DeleteMapping("/bookings/{bookingId}")
    public ResponseEntity<CancelBookingResponse> cancelBooking(
            @PathVariable String bookingId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        String userId = extractUserId(authHeader);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        bookingService.cancelBooking(bookingId, userId);

        CancelBookingResponse response = new CancelBookingResponse();
        response.setBookingId(bookingId);
        response.setStatus("cancelled");
        return ResponseEntity.ok(response);
    }

    // -------------------------------------------------------------------------
    // JWT claim extraction (no crypto verification – MVP; add JWKS in h6-deploy)
    // -------------------------------------------------------------------------

    private String extractUserId(String authHeader) {
        JsonNode claims = decodeJwtPayload(authHeader);
        if (claims == null) return null;
        String sub = claims.path("sub").asText(null);
        return (sub != null && !sub.isBlank()) ? sub : null;
    }

    private String extractOrgId(String authHeader) {
        JsonNode claims = decodeJwtPayload(authHeader);
        if (claims == null) return null;
        String orgId = claims.path("org_id").asText(null);
        return (orgId != null && !orgId.isBlank()) ? orgId : null;
    }

    private JsonNode decodeJwtPayload(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        String token = authHeader.substring(7);
        String[] parts = token.split("\\.");
        if (parts.length < 2) return null;
        try {
            byte[] decoded = Base64.getUrlDecoder().decode(padBase64(parts[1]));
            return objectMapper.readTree(decoded);
        } catch (Exception e) {
            return null;
        }
    }

    private String padBase64(String base64) {
        int padding = base64.length() % 4;
        if (padding == 2) return base64 + "==";
        if (padding == 3) return base64 + "=";
        return base64;
    }

    // -------------------------------------------------------------------------
    // Inner response types
    // -------------------------------------------------------------------------

    public static class BookingsResponse {
        private List<Booking> bookings;

        public List<Booking> getBookings() { return bookings; }
        public void setBookings(List<Booking> bookings) { this.bookings = bookings; }
    }

    public static class CancelBookingResponse {
        private String bookingId;
        private String status;

        public String getBookingId() { return bookingId; }
        public void setBookingId(String bookingId) { this.bookingId = bookingId; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
