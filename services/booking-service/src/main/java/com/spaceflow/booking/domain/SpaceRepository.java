package com.spaceflow.booking.domain;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SpaceRepository extends JpaRepository<Space, String> {
    List<Space> findByActiveTrue();
}
