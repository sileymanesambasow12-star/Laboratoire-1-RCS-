/**
 * Orchestre le cas d’utilisation principal de réservation.
 *
 * Cette classe coordonne l’entité Reservation, son dépôt et les autres
 * microservices. Pour confirmer une réservation, elle doit vérifier les
 * données, obtenir les informations du client et du matériel, réserver la
 * quantité demandée, calculer le total, enregistrer la réservation et produire
 * une notification. Pour une annulation, elle doit remettre le matériel en
 * disponibilité, changer l’état de la réservation et produire une nouvelle
 * notification.
 *
 * Travail demandé :
 * - recevoir le dépôt de réservations.
 * - configurer les adresses des services externes à partir de l’environnement.
 * - fournir les opérations prévues par les contrats REST.
 * - utiliser Axios pour communiquer avec les autres services.
 * - gérer les erreurs : données invalides, ressource absente, stock insuffisant
 *   et réservation déjà annulée.
 * - préserver la cohérence des données autant que possible.
 *
 * Cette classe ne doit pas manipuler directement les objets req et res et ne
 * doit pas exécuter directement de requêtes Mongoose.
 */
import axios from "axios";
import Reservation from "./Reservation.js";

function httpError(message, statusCode) { return Object.assign(new Error(message), { statusCode }); }

export default class ReservationService {
  constructor(repository, httpClient = axios) {
    this.repository = repository;
    this.http = httpClient;
    this.clientUrl = process.env.CLIENT_SERVICE_URL || "http://localhost:4001/api/clients";
    this.equipmentUrl = process.env.EQUIPMENT_SERVICE_URL || "http://localhost:4002/api/equipments";
    this.notificationUrl = process.env.NOTIFICATION_SERVICE_URL || "http://localhost:4004/api/notifications";
  }

  list() { return this.repository.findAll(); }

  async get(id) {
    const reservation = await this.repository.findById(id);
    if (!reservation) throw httpError("Réservation introuvable", 404);
    return reservation;
  }

  async request(operation, fallbackMessage) {
    try { return await operation(); }
    catch (error) {
      const statusCode = error.response?.status;
      const message = error.response?.data?.message || fallbackMessage;
      throw httpError(message, statusCode && statusCode < 500 ? statusCode : 503);
    }
  }

  async notify(data) {
    try { await this.http.post(this.notificationUrl, data); }
    catch (error) { console.error("Notification non enregistrée:", error.message); }
  }

  async create(data) {
    const reservation = new Reservation(data);
    if (!reservation.validate()) throw httpError("Données de réservation invalides", 400);

    const clientResponse = await this.request(
      () => this.http.get(`${this.clientUrl}/${reservation.clientId}`), "Service client indisponible"
    );
    const equipmentResponse = await this.request(
      () => this.http.get(`${this.equipmentUrl}/${reservation.equipmentId}`), "Service matériel indisponible"
    );
    const client = clientResponse.data;
    const equipment = equipmentResponse.data;
    reservation.clientName = client.name;
    reservation.equipmentName = equipment.name;
    reservation.totalPrice = reservation.calculateTotal(equipment.dailyPrice);

    await this.request(
      () => this.http.put(`${this.equipmentUrl}/${reservation.equipmentId}/reserve`, { quantity: reservation.quantity }),
      "Impossible de réserver le matériel"
    );

    let saved;
    try { saved = await this.repository.create(reservation); }
    catch (error) {
      try { await this.http.put(`${this.equipmentUrl}/${reservation.equipmentId}/release`, { quantity: reservation.quantity }); }
      catch (compensationError) { console.error("Échec de restitution après erreur:", compensationError.message); }
      throw error;
    }

    await this.notify({
      recipient: client.email,
      type: "RESERVATION_CONFIRMED",
      message: `Réservation confirmée pour ${reservation.equipmentName} (${reservation.quantity}), total: ${reservation.totalPrice} $`
    });
    return saved;
  }

  async cancel(id) {
    const reservation = await this.get(id);
    if (reservation.status === "CANCELLED") throw httpError("Cette réservation est déjà annulée", 409);

    await this.request(
      () => this.http.put(`${this.equipmentUrl}/${reservation.equipmentId}/release`, { quantity: reservation.quantity }),
      "Impossible de remettre le matériel en disponibilité"
    );

    let updated;
    try { updated = await this.repository.updateStatus(id, "CANCELLED"); }
    catch (error) {
      try { await this.http.put(`${this.equipmentUrl}/${reservation.equipmentId}/reserve`, { quantity: reservation.quantity }); }
      catch (compensationError) { console.error("Échec de compensation d'annulation:", compensationError.message); }
      throw error;
    }

    await this.notify({
      recipient: reservation.clientName,
      type: "RESERVATION_CANCELLED",
      message: `Réservation annulée pour ${reservation.equipmentName} (${reservation.quantity})`
    });
    return updated;
  }
}
