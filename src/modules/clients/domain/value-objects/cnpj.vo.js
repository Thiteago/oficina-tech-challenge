export class CNPJ {
  constructor(value) {
    if (!CNPJ.isValid(value)) {
      throw new Error("CNPJ inválido");
    }
    this.value = CNPJ.clean(value);
  }

  get value(){
    return this._value;
  }

  set value(cleanedCnpj){
    this._value = cleanedCnpj;
  }

  static clean(value) {
    return value.replace(/\D/g, "");
  }

  static isValid(cnpj) {
    cnpj = cnpj.replace(/[^\d]+/g,'');
 
    if(cnpj == '') return false;
     
    if (cnpj.length != 14) return false;
 
    if (cnpj == "00000000000000" || 
        cnpj == "11111111111111" || 
        cnpj == "22222222222222" || 
        cnpj == "33333333333333" || 
        cnpj == "44444444444444" || 
        cnpj == "55555555555555" || 
        cnpj == "66666666666666" || 
        cnpj == "77777777777777" || 
        cnpj == "88888888888888" || 
        cnpj == "99999999999999")
        return false;
         
    length = cnpj.length - 2
    numbers = cnpj.substring(0,length);
    digits = cnpj.substring(length);
    sum = 0;
    pos = length - 7;
    for (i = length; i >= 1; i--) {
      sum += numbers.charAt(length - i) * pos--;
      if (pos < 2)
            pos = 9;
    }
    result = sum % 11 < 2 ? 0 : 11 - sum % 11;
    if (result != digits.charAt(0))
        return false;
         
    length = length + 1;
    numbers = cnpj.substring(0,length);
    sum = 0;
    pos = length - 7;
    for (i = length; i >= 1; i--) {
      sum += numbers.charAt(length - i) * pos--;
      if (pos < 2)
            pos = 9;
    }
    result = sum % 11 < 2 ? 0 : 11 - sum % 11;
    if (result != digits.charAt(1))
          return false;
           
    return true;
  }
}
