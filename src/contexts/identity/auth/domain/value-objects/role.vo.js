export class Role {
  static enum = ["ADMIN", "MECHANIC", "CLIENT"];

  constructor(value) {
    if (!Role.isValid(value)) {
      throw new Error("Role inválido");
    }
    this.value = Role.normalize(value);
  }

  get value(){
    return this._value;
  }

  set value(validRole){
    this._value = validRole;
  }

  static normalize(value) {
    return value.trim().toUpperCase();
  }

  static isValid(value) {
    if (!value) return false;
    return Role.enum.includes(value.toUpperCase());
  }
}
