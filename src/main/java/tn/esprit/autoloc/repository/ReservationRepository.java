package tn.esprit.autoloc.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.esprit.autoloc.domain.Reservation;

import java.time.LocalDate;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByDateDebutAfter(LocalDate date);

    List<Reservation> findByDateFinBefore(LocalDate date);

    @Query("SELECT r FROM Reservation r WHERE r.client.idClient = :idClient")
    List<Reservation> getReservationsByClient(@Param("idClient") Long idClient);

    @Query("SELECT c.nom, c.prenom, COUNT(r) FROM Reservation r JOIN r.client c GROUP BY c.idClient, c.nom, c.prenom")
    List<Object[]> countReservationsByClient();
}
