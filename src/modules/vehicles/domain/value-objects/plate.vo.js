export class Plate {
  constructor(value) {
    const cleaned = Plate.clean(value);

    if (!Plate.isValid(cleaned)) {
      throw new Error(`Placa de veículo inválida: "${value}"`);
    }
    this.value = cleaned;
  }

  getValue() {
    return this.value;
  }

  static clean(plate) {
    if (!plate) return "";
    return plate.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  }

  static isValid(plate) {
    if (!plate) return false;

    const REGEX_ANTIGA = /^[A-Z]{3}[0-9]{4}$/;
    const REGEX_MERCOSUL = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;

    return REGEX_ANTIGA.test(plate) || REGEX_MERCOSUL.test(plate);
  }
}
