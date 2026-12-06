package tn.esprit.autoloc.service;

import tn.esprit.autoloc.domain.Reservation;

import java.time.LocalDate;
import java.util.List;

public interface IReservationService {
    public Reservation ajouterReservation(Reservation reservation);
    public Reservation modifierReservation(Reservation reservation);
    public Reservation getReservationById(Long id);
    public void supprimerReservation(Long id);
    List<Reservation> getAllReservations();

    List<Reservation> getReservationsByDateDebutAfter(LocalDate date);
    List<Reservation> getReservationsByDateFinBefore(LocalDate date);

    List<Reservation> getReservationsByClient(Long idClient);
    List<Object[]> countReservationsByClient();
}
