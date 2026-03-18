package com.spaceflow.booking.api;

import com.spaceflow.booking.domain.Space;
import com.spaceflow.booking.domain.SpaceRepository;
import com.spaceflow.booking.dto.AvailabilityResponse;
import com.spaceflow.booking.dto.SpaceDto;
import com.spaceflow.booking.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/spaces")
public class SpacesController {

    private final SpaceRepository spaceRepository;
    private final BookingService bookingService;

    public SpacesController(SpaceRepository spaceRepository, BookingService bookingService) {
        this.spaceRepository = spaceRepository;
        this.bookingService = bookingService;
    }

    @GetMapping
    public ResponseEntity<List<SpaceDto>> listSpaces() {
        List<SpaceDto> spaces = spaceRepository.findByActiveTrue()
                .stream()
                .map(this::toDto)
                .toList();
        return ResponseEntity.ok(spaces);
    }

    @GetMapping("/{spaceId}/availability")
    public ResponseEntity<AvailabilityResponse> checkAvailability(
            @PathVariable String spaceId,
            @RequestParam String startTime,
            @RequestParam String endTime) {

        OffsetDateTime start = OffsetDateTime.parse(startTime);
        OffsetDateTime end = OffsetDateTime.parse(endTime);
        return ResponseEntity.ok(bookingService.checkAvailability(spaceId, start, end));
    }

    private SpaceDto toDto(Space space) {
        SpaceDto dto = new SpaceDto();
        dto.setId(space.getId());
        dto.setName(space.getName());
        dto.setType(space.getType());
        dto.setCapacity(space.getCapacity());
        dto.setFloor(space.getFloor());
        dto.setDescription(space.getDescription());
        dto.setAmenities(space.getAmenities());
        return dto;
    }
}
