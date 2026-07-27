/**
 * Représente une réservation de matériel effectuée par un client.
 *
 * Cette classe porte les données et calculs propres à une réservation. Elle
 * doit notamment interpréter correctement les dates et la quantité, vérifier
 * la cohérence de la période demandée et participer au calcul du montant de la
 * location à partir du prix quotidien fourni par le service du matériel.
 *
 * Travail demandé :
 * - déduire toutes les données d’une réservation à partir des besoins.
 * - normaliser les nombres et les dates lors de la création de l’objet.
 * - attribuer un état initial lorsqu’il n’est pas fourni.
 * - calculer la durée facturable de la location.
 * - calculer le total à partir de la durée, de la quantité et d’un prix.
 * - vérifier la validité de la réservation.
 *
 * Cette classe ne doit appeler aucun autre service et ne doit pas utiliser
 * directement MongoDB.
 */
export default class Reservation {
  constructor({ clientId, equipmentId, quantity, startDate, endDate, clientName = "", equipmentName = "", totalPrice = 0, status = "CONFIRMED" } = {}) {
    this.clientId = clientId;
    this.equipmentId = equipmentId;
    this.quantity = Number(quantity);
    this.startDate = new Date(startDate);
    this.endDate = new Date(endDate);
    this.clientName = clientName;
    this.equipmentName = equipmentName;
    this.totalPrice = Number(totalPrice);
    this.status = status || "CONFIRMED";
  }

  billableDays() {
    if (Number.isNaN(this.startDate.getTime()) || Number.isNaN(this.endDate.getTime())) return 0;
    return Math.floor((this.endDate.getTime() - this.startDate.getTime()) / 86400000) + 1;
  }

  calculateTotal(dailyPrice) {
    return this.billableDays() * this.quantity * Number(dailyPrice);
  }

  validate() {
    return Boolean(this.clientId && this.equipmentId && Number.isInteger(this.quantity) && this.quantity >= 1 &&
      !Number.isNaN(this.startDate.getTime()) && !Number.isNaN(this.endDate.getTime()) && this.endDate >= this.startDate);
  }
}
