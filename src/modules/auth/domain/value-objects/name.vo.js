export class Name {
  constructor(value) {
    let name = Name.normalize(value);
    if (!Name.isValid(name)) {
      throw new Error("Nome inválido");
    }
    this.value = name;
  }

  get value(){
    return this._value;
  }

  set value(validName){
    this._value = validName;
  }

  static normalize(value) {
    return value.trim();
  }

  static isValid(value) {
    if (!value) return false;
    return value.length >= 2 && value.length <= 100;
  }
}
