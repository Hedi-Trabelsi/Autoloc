package tn.esprit.autoloc.service;

import tn.esprit.autoloc.domain.Maintenance;

import java.time.LocalDate;
import java.util.List;

public interface IMaintenanceService {
    public Maintenance ajouterMaintenance(Maintenance maintenance);
    public Maintenance modifierMaintenance(Maintenance maintenance);
    public Maintenance getMaintenanceById(Long id);
    public void supprimerMaintenance(Long id);
    List<Maintenance> getAllMaintenances();

    List<Maintenance> getMaintenancesByDateFinBetween(LocalDate dateDebut, LocalDate dateFin);
}
