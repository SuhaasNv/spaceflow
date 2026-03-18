package com.spaceflow.booking.config;

import com.spaceflow.booking.domain.Space;
import com.spaceflow.booking.domain.SpaceRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds the database with 5 sample spaces on first startup.
 * Only runs when no spaces exist in the database.
 */
@Component
public class DataSeeder {

    private final SpaceRepository spaceRepository;

    public DataSeeder(SpaceRepository spaceRepository) {
        this.spaceRepository = spaceRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void seedSpaces() {
        if (spaceRepository.count() > 0) {
            return;
        }

        List<Space> spaces = List.of(
                space("space-001", "Horizon Room", "meeting-room", 8, "Floor 1",
                        "A bright, south-facing meeting room ideal for team workshops and client presentations.",
                        "Whiteboard, Video Conferencing, HDMI Display, Air Conditioning"),

                space("space-002", "Focus Booth A", "phone-booth", 1, "Floor 1",
                        "A private, sound-insulated booth for focused calls or deep work sessions.",
                        "Standing Desk, USB Charging, Sound Insulation"),

                space("space-003", "Innovation Lab", "collaboration-area", 20, "Floor 2",
                        "An open-plan collaboration area with flexible furniture for large team sessions and brainstorming.",
                        "Movable Furniture, Multiple Whiteboards, Projector, Coffee Station"),

                space("space-004", "Skyline Suite", "office", 4, "Floor 2",
                        "A private office with panoramic views, ideal for small teams or executive use.",
                        "Dedicated Desks, Video Conferencing, Mini Fridge, Secure Entry"),

                space("space-005", "Agile Hub", "meeting-room", 12, "Floor 3",
                        "A spacious agile workspace designed for stand-ups, retrospectives, and sprint planning.",
                        "Standing Tables, Digital Kanban Board, Video Conferencing, Dual Displays")
        );

        spaceRepository.saveAll(spaces);
    }

    private Space space(String id, String name, String type, int capacity,
                        String floor, String description, String amenities) {
        Space s = new Space();
        s.setId(id);
        s.setName(name);
        s.setType(type);
        s.setCapacity(capacity);
        s.setFloor(floor);
        s.setDescription(description);
        s.setAmenities(amenities);
        s.setActive(true);
        return s;
    }
}
