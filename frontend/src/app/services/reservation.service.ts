// Service Angular : point de passage vers l'API des réservations. Il ne fait que déléguer.
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Poste } from '../models/poste.model';
import { Reservation, ReservationCreateDto } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/reservations';

  // Le client reçoit ses réservations, le personnel les reçoit toutes (c'est l'API qui décide)
  getReservations(): Promise<Reservation[]> {
    return firstValueFrom(this.http.get<Reservation[]>(this.apiUrl));
  }

  // Postes réservables sur un créneau (les dates sont envoyées dans l'URL)
  getPostesLibres(debut: string, fin: string): Promise<Poste[]> {
    return firstValueFrom(
      this.http.get<Poste[]>(`${this.apiUrl}/postes-libres`, { params: { debut, fin } }),
    );
  }

  addReservation(dto: ReservationCreateDto): Promise<Reservation> {
    return firstValueFrom(this.http.post<Reservation>(this.apiUrl, dto));
  }

  annulerReservation(id: number): Promise<Reservation> {
    return firstValueFrom(this.http.patch<Reservation>(`${this.apiUrl}/${id}/annuler`, {}));
  }
}
