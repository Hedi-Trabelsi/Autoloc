package tn.esprit.autoloc.controller;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import tn.esprit.autoloc.dto.ClientRequestDto;
import tn.esprit.autoloc.dto.ClientResponseDto;
import tn.esprit.autoloc.service.IClientService;

@RestController
@AllArgsConstructor
@RequestMapping("/api/clients")
public class ClientRestController {
    private final IClientService clientService;

    @PostMapping
    public ClientResponseDto ajouterClient(@Valid @RequestBody ClientRequestDto clientRequestDto) {
        return clientService.ajouterClient(clientRequestDto);
    }

    @GetMapping("/{id}")
    public ClientResponseDto getClientById(@PathVariable Long id) {
        return clientService.getClientDtoById(id);
    }
}
