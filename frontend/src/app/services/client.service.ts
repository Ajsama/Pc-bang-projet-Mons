// Service des clients : envoie les demandes à l'API
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Client, ClientCreateDto, ClientUpdateDto } from '../models/client.model';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/clients';

  // firstValueFrom transforme la réponse HTTP en Promise, pour pouvoir utiliser async / await

  // Tous les clients
  getClients(): Promise<Client[]> {
    return firstValueFrom(this.http.get<Client[]>(this.apiUrl));
  }

  // Un seul client
  getClientById(id: number): Promise<Client> {
    return firstValueFrom(this.http.get<Client>(`${this.apiUrl}/${id}`));
  }

  // Ajouter un client
  addClient(dto: ClientCreateDto): Promise<Client> {
    return firstValueFrom(this.http.post<Client>(this.apiUrl, dto));
  }

  // Modifier un client
  updateClient(id: number, dto: ClientUpdateDto): Promise<Client> {
    return firstValueFrom(this.http.put<Client>(`${this.apiUrl}/${id}`, dto));
  }

  // Supprimer un client
  deleteClient(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}
