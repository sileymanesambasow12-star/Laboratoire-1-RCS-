/**
 * Contient la logique applicative du service du matériel.
 *
 * Cette classe orchestre l’entité Equipment et son dépôt. Elle doit gérer le
 * catalogue, valider les nouveaux articles et appliquer les règles de stock
 * lors d’une réservation ou d’une remise en disponibilité.
 *
 * Travail demandé :
 * - recevoir le dépôt de matériel;
 * - exposer les opérations requises par les contrats REST;
 * - valider les données avant la création;
 * - empêcher une réservation lorsque le matériel est absent ou insuffisant;
 * - diminuer ou augmenter la quantité disponible de façon cohérente;
 * - produire des erreurs compréhensibles lorsque l’opération est impossible.
 *
 * Cette classe ne doit pas traiter directement les objets req et res.
 */
import Equipment from "./Equipment.js";

function httpError(message, statusCode) { return Object.assign(new Error(message), { statusCode }); }
function validQuantity(value) { const quantity = Number(value); return Number.isInteger(quantity) && quantity >= 1 ? quantity : null; }

export default class EquipmentService {
  constructor(repository) { this.repository = repository; }
  list() { return this.repository.findAll(); }
  async get(id) {
    const equipment = await this.repository.findById(id);
    if (!equipment) throw httpError("Matériel introuvable", 404);
    return equipment;
  }
  async create(data) {
    const equipment = new Equipment(data);
    if (!equipment.validate()) throw httpError("Données du matériel invalides", 400);
    return this.repository.create(equipment);
  }
  async update(id, data) {
    const equipment = new Equipment(data);
    if (!equipment.validate()) throw httpError("Données du matériel invalides", 400);
    const updated = await this.repository.update(id, equipment);
    if (!updated) throw httpError("Matériel introuvable", 404);
    return updated;
  }
  async delete(id) {
    if (!await this.repository.delete(id)) throw httpError("Matériel introuvable", 404);
  }
  async reserve(id, value) {
    const quantity = validQuantity(value);
    if (!quantity) throw httpError("La quantité doit être un entier supérieur ou égal à 1", 400);
    if (!await this.repository.findById(id)) throw httpError("Matériel introuvable", 404);
    const updated = await this.repository.reserve(id, quantity);
    if (!updated) throw httpError("Quantité disponible insuffisante", 409);
    return updated;
  }
  async release(id, value) {
    const quantity = validQuantity(value);
    if (!quantity) throw httpError("La quantité doit être un entier supérieur ou égal à 1", 400);
    const updated = await this.repository.release(id, quantity);
    if (!updated) throw httpError("Matériel introuvable", 404);
    return updated;
  }
}
