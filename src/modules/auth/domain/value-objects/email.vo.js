export class Email {
  constructor(value) {
    if (!Email.isValid(value)) {
      throw new Error("Email inválido");
    }
    this.value = Email.normalize(value);
  }

  get value(){
    return this._value;
  }

  set value(validEmail){
    this._value = validEmail;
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
