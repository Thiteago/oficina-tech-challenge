export class Email {
  constructor(value) {
    if (!Email.isValid(value)) {
      throw new Error("Email inválido");
    }
    this.value = Email.normalize(value);
  }

  getValue() {
    return this.value;
  }

  static normalize(value) {
    return value.trim().toLowerCase();
  }

  static isValid(value) {
    if (!value) return false;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  }
}
