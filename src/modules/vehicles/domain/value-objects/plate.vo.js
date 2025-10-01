export class Plate {
  static REGEX_ANTIGA = /^[A-Z]{3}[0-9]{4}$/;
  static REGEX_MERCOSUL = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;

  constructor(value) {
    const cleaned = Plate.clean(value);

    if (!Plate.isValid(cleaned)) {
      throw new Error(`Placa de veículo inválida: "${value}"`);
    }
    this.value = cleaned;
  }

  get value() {
    return this._value;
  }

  set value(cleanedValue) {
    this._value = cleanedValue;
  }

  static clean(plate) {
    if (!plate) return "";
    return plate.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  }

  static isValid(plate) {
    if (!plate) return false;
    return Plate.REGEX_ANTIGA.test(plate) || Plate.REGEX_MERCOSUL.test(plate);
  }
}
