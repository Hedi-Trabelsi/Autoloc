package tn.esprit.autoloc.controller;

import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.domain.CategorieVehicule;
import tn.esprit.autoloc.domain.StatutVehicule;
import tn.esprit.autoloc.domain.Vehicule;
import tn.esprit.autoloc.service.IVehiculeService;

import java.math.BigDecimal;
import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/vehicules")
public class VehiculeController {
    private final IVehiculeService vehiculeService;

    @PostMapping("/ajouterVehicule")
    public Vehicule ajouterVehicule(@RequestBody Vehicule vehicule) {
        return vehiculeService.ajouterVehicule(vehicule);
    }

    @PutMapping("/modifierVehicule")
    public Vehicule modifierVehicule(@RequestBody Vehicule vehicule) {
        return vehiculeService.modifierVehicule(vehicule);
    }

    @GetMapping("/getAllVehicules")
    public List<Vehicule> getAllVehicules() {
        return vehiculeService.getAllVehicules();
    }
    @GetMapping("/recupererVehicule/{id}")
    public Vehicule getVehiculeById(@PathVariable Long id) {
        return vehiculeService.getVehiculeById(id);
    }
    @DeleteMapping("/deleteVehiculeById/{id}")
    public void supprimerVehicule(@PathVariable Long id) {
        vehiculeService.supprimerVehicule(id);
    }

    @PutMapping("/affecterEquipement/{idVehicule}/{idEquipement}")
    public Vehicule affecterEquipement(@PathVariable Long idVehicule, @PathVariable Long idEquipement) {
        return vehiculeService.affecterEquipement(idVehicule, idEquipement);
    }

    @PutMapping("/desaffecterEquipement/{idVehicule}/{idEquipement}")
    public Vehicule desaffecterEquipement(@PathVariable Long idVehicule, @PathVariable Long idEquipement) {
        return vehiculeService.desaffecterEquipement(idVehicule, idEquipement);
    }

    @GetMapping("/recupererVehiculesParMarque/{marque}")
    public List<Vehicule> getVehiculesByMarque(@PathVariable String marque) {
        return vehiculeService.getVehiculesByMarque(marque);
    }

    @GetMapping("/recupererVehiculesParCategorie/{categorie}")
    public List<Vehicule> getVehiculesByCategorie(@PathVariable CategorieVehicule categorie) {
        return vehiculeService.getVehiculesByCategorie(categorie);
    }

    @GetMapping("/recupererVehiculesParMarqueContenant/{marque}")
    public List<Vehicule> getVehiculesByMarqueContaining(@PathVariable String marque) {
        return vehiculeService.getVehiculesByMarqueContaining(marque);
    }

    @GetMapping("/recupererVehiculesParModeleCommencantPar/{modele}")
    public List<Vehicule> getVehiculesByModeleStartingWith(@PathVariable String modele) {
        return vehiculeService.getVehiculesByModeleStartingWith(modele);
    }

    @GetMapping("/recupererVehiculesTarifSuperieurA/{tarif}")
    public List<Vehicule> getVehiculesByTarifGreaterThan(@PathVariable BigDecimal tarif) {
        return vehiculeService.getVehiculesByTarifGreaterThan(tarif);
    }

    @GetMapping("/recupererVehiculesTarifInferieurA/{tarif}")
    public List<Vehicule> getVehiculesByTarifLessThan(@PathVariable BigDecimal tarif) {
        return vehiculeService.getVehiculesByTarifLessThan(tarif);
    }

    @GetMapping("/recupererVehiculesTarifSuperieurOuEgalA/{tarif}")
    public List<Vehicule> getVehiculesByTarifGreaterThanEqual(@PathVariable BigDecimal tarif) {
        return vehiculeService.getVehiculesByTarifGreaterThanEqual(tarif);
    }

    @GetMapping("/recupererVehiculesParMarqueEtStatut/{marque}/{statut}")
    public List<Vehicule> getVehiculesByMarqueAndStatut(@PathVariable String marque, @PathVariable StatutVehicule statut) {
        return vehiculeService.getVehiculesByMarqueAndStatut(marque, statut);
    }

    @GetMapping("/recupererVehiculesParCategories")
    public List<Vehicule> getVehiculesByCategories(@RequestParam List<CategorieVehicule> categories) {
        return vehiculeService.getVehiculesByCategories(categories);
    }

    @GetMapping("/recupererVehiculesParMarqueEtTarifInferieurA/{marque}/{tarif}")
    public List<Vehicule> getVehiculesByMarqueAndTarifLessThan(@PathVariable String marque, @PathVariable BigDecimal tarif) {
        return vehiculeService.getVehiculesByMarqueAndTarifLessThan(marque, tarif);
    }

    @GetMapping("/recupererVehiculesDisponiblesTriesParTarifAsc")
    public List<Vehicule> getVehiculesDisponiblesTriesParTarifAsc() {
        return vehiculeService.getVehiculesByStatutOrderByTarifAsc(StatutVehicule.DISPONIBLE);
    }

    @GetMapping("/recupererVehiculesTriesParTarifDesc")
    public List<Vehicule> getVehiculesTriesParTarifDesc() {
        return vehiculeService.getVehiculesOrderByTarifDesc();
    }

    @GetMapping("/recupererVehiculesParAgence/{idAgence}")
    public List<Vehicule> getVehiculesByAgence(@PathVariable Long idAgence) {
        return vehiculeService.getVehiculesByAgence(idAgence);
    }

    @GetMapping("/compterVehiculesParAgence")
    public List<Object[]> countVehiculesByAgence() {
        return vehiculeService.countVehiculesByAgence();
    }
}
