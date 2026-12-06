package tn.esprit.autoloc.controller;

import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.domain.Reservation;
import tn.esprit.autoloc.service.IReservationService;

import java.time.LocalDate;
import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/reservations")
public class ReservationController {
    private final IReservationService reservationService;

    @PostMapping("/ajouterReservation")
    public Reservation ajouterReservation(@RequestBody Reservation reservation) {
        return reservationService.ajouterReservation(reservation);
    }

    @PutMapping("/modifierReservation")
    public Reservation modifierReservation(@RequestBody Reservation reservation) {
        return reservationService.modifierReservation(reservation);
    }

    @GetMapping("/getAllReservations")
    public List<Reservation> getAllReservations() {
        return reservationService.getAllReservations();
    }

    @GetMapping("/recupererReservation/{id}")
    public Reservation getReservationById(@PathVariable Long id) {
        return reservationService.getReservationById(id);
    }

    @DeleteMapping("/deleteReservationById/{id}")
    public void supprimerReservation(@PathVariable Long id) {
        reservationService.supprimerReservation(id);
    }

    @GetMapping("/recupererReservationsDateDebutApres/{date}")
    public List<Reservation> getReservationsByDateDebutAfter(@PathVariable LocalDate date) {
        return reservationService.getReservationsByDateDebutAfter(date);
    }

    @GetMapping("/recupererReservationsDateFinAvant/{date}")
    public List<Reservation> getReservationsByDateFinBefore(@PathVariable LocalDate date) {
        return reservationService.getReservationsByDateFinBefore(date);
    }

    @GetMapping("/recupererReservationsParClient/{idClient}")
    public List<Reservation> getReservationsByClient(@PathVariable Long idClient) {
        return reservationService.getReservationsByClient(idClient);
    }

    @GetMapping("/compterReservationsParClient")
    public List<Object[]> countReservationsByClient() {
        return reservationService.countReservationsByClient();
    }
}
