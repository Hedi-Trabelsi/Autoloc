package tn.esprit.autoloc.controller;

import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.dto.ReservationResponseDto;
import tn.esprit.autoloc.service.IReservationService;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/reservations")
public class ReservationRestController {
    private final IReservationService reservationService;

    @GetMapping
    public List<ReservationResponseDto> getAllReservations() {
        return reservationService.getAllReservationsDto();
    }

    @GetMapping("/client/{idClient}")
    public List<ReservationResponseDto> getReservationsByClient(@PathVariable Long idClient) {
        return reservationService.getReservationsDtoByClient(idClient);
    }
}
