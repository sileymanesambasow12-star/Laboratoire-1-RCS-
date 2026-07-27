/**
 * Contient la logique applicative du service des clients.
 *
 * Cette classe constitue l’intermédiaire entre les routes REST, l’entité
 * Client et le dépôt de clients. Elle doit appliquer les règles métier avant
 * de demander au dépôt de lire ou de modifier les données.
 *
 * Travail demandé :
 * - recevoir le dépôt nécessaire à son fonctionnement;
 * - offrir les opérations correspondant aux cas d’utilisation du service;
 * - créer et valider l’entité appropriée avant un enregistrement;
 * - déléguer la persistance au dépôt;
 * - signaler clairement les données invalides.
 *
 * Cette classe ne doit pas utiliser directement Express ni Mongoose.
 */
import Client from "./Client.js";

function httpError(message, statusCode) {
  return Object.assign(new Error(message), { statusCode });
}

export default class ClientService {
  constructor(repository) { this.repository = repository; }
  list() { return this.repository.findAll(); }

  async get(id) {
    const client = await this.repository.findById(id);
    if (!client) throw httpError("Client introuvable", 404);
    return client;
  }

  async create(data) {
    const client = new Client(data);
    if (!client.validate()) throw httpError("Nom, courriel valide et téléphone sont requis", 400);
    if (await this.repository.findByEmail(client.email)) throw httpError("Ce courriel est déjà utilisé", 409);
    return this.repository.create(client);
  }

  async update(id, data) {
    const client = new Client(data);
    if (!client.validate()) throw httpError("Nom, courriel valide et téléphone sont requis", 400);
    const duplicate = await this.repository.findByEmail(client.email);
    if (duplicate && String(duplicate._id) !== String(id)) throw httpError("Ce courriel est déjà utilisé", 409);
    const updated = await this.repository.update(id, client);
    if (!updated) throw httpError("Client introuvable", 404);
    return updated;
  }

  async delete(id) {
    if (!await this.repository.delete(id)) throw httpError("Client introuvable", 404);
  }
}
