package tn.esprit.autoloc.service;

import tn.esprit.autoloc.domain.CategorieVehicule;
import tn.esprit.autoloc.domain.StatutVehicule;
import tn.esprit.autoloc.domain.Vehicule;

import java.math.BigDecimal;
import java.util.List;

public interface IVehiculeService {
    public Vehicule ajouterVehicule(Vehicule vehicule);
    public Vehicule modifierVehicule(Vehicule vehicule);
    public Vehicule getVehiculeById(Long id);
    public void supprimerVehicule(Long id);
    List<Vehicule> getAllVehicules();
    public Vehicule affecterEquipement(Long idVehicule, Long idEquipement);
    public Vehicule desaffecterEquipement(Long idVehicule, Long idEquipement);

    List<Vehicule> getVehiculesByMarque(String marque);
    List<Vehicule> getVehiculesByCategorie(CategorieVehicule categorie);
    List<Vehicule> getVehiculesByMarqueContaining(String marque);
    List<Vehicule> getVehiculesByModeleStartingWith(String modele);
    List<Vehicule> getVehiculesByTarifGreaterThan(BigDecimal tarif);
    List<Vehicule> getVehiculesByTarifLessThan(BigDecimal tarif);
    List<Vehicule> getVehiculesByTarifGreaterThanEqual(BigDecimal tarif);
    List<Vehicule> getVehiculesByMarqueAndStatut(String marque, StatutVehicule statut);
    List<Vehicule> getVehiculesByCategories(List<CategorieVehicule> categories);
    List<Vehicule> getVehiculesByMarqueAndTarifLessThan(String marque, BigDecimal tarif);
    List<Vehicule> getVehiculesByStatutOrderByTarifAsc(StatutVehicule statut);
    List<Vehicule> getVehiculesOrderByTarifDesc();

    List<Vehicule> getVehiculesByAgence(Long idAgence);
    List<Object[]> countVehiculesByAgence();
}
