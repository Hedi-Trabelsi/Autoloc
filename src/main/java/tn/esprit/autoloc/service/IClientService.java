package tn.esprit.autoloc.service;

import tn.esprit.autoloc.domain.Client;
import tn.esprit.autoloc.dto.ClientRequestDto;
import tn.esprit.autoloc.dto.ClientResponseDto;

import java.util.List;

public interface IClientService {
    public Client ajouterClient(Client client);
    public Client modifierClient(Client client);
    public Client getClientById(Long id);
    public void supprimerClient(Long id);
    List<Client> getAllClients();

    ClientResponseDto ajouterClient(ClientRequestDto clientRequestDto);
    ClientResponseDto getClientDtoById(Long id);
}
