package com.spaceflow.booking.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<BookingRecord, String> {

    List<BookingRecord> findByOwnerReferenceOrderByStartTimeDesc(String ownerReference);

    List<BookingRecord> findBySpaceIdAndStartTimeBetweenOrderByStartTimeAsc(
            String spaceId, OffsetDateTime from, OffsetDateTime to);

    @Query("""
            SELECT b FROM BookingRecord b
            WHERE b.spaceId = :spaceId
              AND b.status != 'cancelled'
              AND b.startTime < :endTime
              AND b.endTime > :startTime
            """)
    List<BookingRecord> findConflicting(
            @Param("spaceId") String spaceId,
            @Param("startTime") OffsetDateTime startTime,
            @Param("endTime") OffsetDateTime endTime);
}
