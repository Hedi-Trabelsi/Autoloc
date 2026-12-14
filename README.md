# AutoLoc – Gestion d'une agence de location de véhicules

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.1-brightgreen)
![MySQL](https://img.shields.io/badge/MySQL-8-blue)
![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D)
![MapStruct](https://img.shields.io/badge/MapStruct-1.6.3-red)

Application back-end **Spring Boot** développée dans le cadre du module **Architecture des SI II (Spring)** à **ESPRIT – UP ASI**.

AutoLoc gère les agences, les véhicules, les clients, les réservations, les contrats, les paiements, les employés, les équipements et les maintenances d'une entreprise de location de voitures, à travers une API REST documentée avec Swagger.

---

## Sommaire

- [Technologies](#technologies)
- [Architecture](#architecture)
- [Modèle de données](#modèle-de-données)
- [Ateliers réalisés](#ateliers-réalisés)
- [Endpoints principaux](#endpoints-principaux)
- [Lancer le projet](#lancer-le-projet)
- [Auteur](#auteur)

---

## Technologies

| Outil | Rôle |
|---|---|
| Java 17 | Langage |
| Spring Boot 4.1.1 | Framework principal |
| Spring Data JPA / Hibernate | Persistance des données |
| MySQL | Base de données |
| Lombok | Réduction du code (getters, setters, constructeurs) |
| MapStruct | Conversion entités ⇄ DTO |
| Bean Validation | Validation des données reçues |
| Springdoc OpenAPI (Swagger) | Documentation et test de l'API |
| Maven | Gestion des dépendances |

---

## Architecture

Le projet suit une architecture en couches :

```
Controller  →  Service  →  Repository  →  Base de données
     ↑             ↑
    DTO  ←——  Mapper (MapStruct)
```

```
src/main/java/tn/esprit/autoloc
├── controller   → RestControllers (exposition de l'API)
├── service      → Interfaces + implémentations (logique métier)
├── repository   → Interfaces Spring Data JPA (Keywords + JPQL)
├── domain       → Entités JPA et énumérations
├── dto          → Objets de transfert (Request / Response)
├── mapper       → Mappers MapStruct
└── exception    → Gestion globale des erreurs de validation
```

---

## Modèle de données

```mermaid
classDiagram
    Agence "1" --> "*" Vehicule
    Agence "1" --> "*" Employe
    Vehicule "*" --> "*" Equipement
    Vehicule "1" --> "*" Maintenance
    Vehicule "1" --> "*" Reservation
    Client "1" --> "*" Reservation
    Reservation "1" --> "1" Contrat
    Contrat "1" --> "*" Paiement

    class Agence {
        nom
        ville
        adresse
        telephone
    }
    class Vehicule {
        immatriculation
        marque
        modele
        categorie
        tarifJournalier
        statut
    }
    class Client {
        nom
        prenom
        email
        telephone
        numPermis
        dateInscription
    }
    class Reservation {
        dateDebut
        dateFin
        statut
    }
    class Contrat {
        dateSignature
        montantTotal
        valide
    }
    class Paiement {
        montant
        datePaiement
        modePaiement
    }
    class Employe {
        nom
        prenom
        role
    }
    class Equipement {
        libelle
    }
    class Maintenance {
        dateDebut
        dateFin
        description
    }
```

**Énumérations :** `CategorieVehicule`, `StatutVehicule`, `StatutReservation`, `ModePaiement`, `RoleEmploye`.

---

## Ateliers réalisés

| # | Atelier | Contenu |
|---|---|---|
| 1 | Entités & associations | Entités JPA, énumérations, colonnes et relations (`@OneToMany`, `@ManyToOne`, `@ManyToMany`, `@OneToOne`) |
| 2 | CRUD | Repository, Service et RestController pour chaque entité, testés avec Swagger |
| 3 | Affectation / désaffectation | Affecter un employé à une agence, des équipements à un véhicule, une agence avec ses véhicules |
| 4 | Spring Data JPA – Keywords | Recherches simples, partielles, comparaisons, combinaisons, dates et tri (`findBy…`, `Containing`, `GreaterThan`, `OrderBy`…) |
| 5 | Spring Data JPA – JPQL | Requêtes `@Query` avec jointures, `COUNT` et `GROUP BY` |
| 6 | DTO & Validation | `ClientRequestDto`, `ClientResponseDto`, `ReservationResponseDto`, mappers MapStruct, `@Valid` et `@RestControllerAdvice` |

### Exemples de requêtes JPQL

```java
@Query("SELECT v FROM Vehicule v WHERE v.agence.idAgence = :idAgence")
List<Vehicule> getVehiculesByAgence(@Param("idAgence") Long idAgence);

@Query("SELECT a.nom, COUNT(v) FROM Vehicule v JOIN v.agence a GROUP BY a.idAgence, a.nom")
List<Object[]> countVehiculesByAgence();
```

---

## Endpoints principaux

### CRUD (pour chaque entité)

Chaque contrôleur (`/agences`, `/vehicules`, `/clients`, `/reservations`, `/contrats`, `/paiements`, `/employes`, `/equipements`, `/maintenances`) propose :

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/ajouter{Entite}` | Ajouter |
| PUT | `/modifier{Entite}` | Modifier |
| GET | `/getAll{Entites}` | Lister |
| GET | `/recuperer{Entite}/{id}` | Consulter par id |
| DELETE | `/delete{Entite}ById/{id}` | Supprimer |

### Requêtes JPQL

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/vehicules/recupererVehiculesParAgence/{idAgence}` | Véhicules d'une agence |
| GET | `/reservations/recupererReservationsParClient/{idClient}` | Réservations d'un client |
| GET | `/vehicules/compterVehiculesParAgence` | Nombre de véhicules par agence |
| GET | `/reservations/compterReservationsParClient` | Nombre de réservations par client |

### DTO

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/clients` | Ajouter un client (validation du nom et du prénom) |
| GET | `/api/clients/{id}` | Consulter un client |
| GET | `/api/reservations` | Lister les réservations (infos client et véhicule) |
| GET | `/api/reservations/client/{idClient}` | Réservations d'un client |

---

## Lancer le projet

### Prérequis

- Java 17
- MySQL démarré sur le port `3306` (utilisateur `root`, sans mot de passe)
- Maven (ou le wrapper `mvnw` inclus)

### Étapes

```bash
git clone https://github.com/Hedi-Trabelsi/Autoloc.git
cd Autoloc
./mvnw spring-boot:run
```

La base `autoloc_db2` est créée automatiquement au démarrage.

| Ressource | URL |
|---|---|
| API | http://localhost:8081 |
| Swagger UI | http://localhost:8081/swagger-ui/index.html |

---

## Auteur

**Hedi Trabelsi** – ESPRIT, UP ASI
GitHub : [@Hedi-Trabelsi](https://github.com/Hedi-Trabelsi)
