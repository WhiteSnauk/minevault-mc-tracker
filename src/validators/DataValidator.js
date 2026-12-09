import { APP_CONFIG } from "../../config/appConfig.js";
import { BusinessRuleException, ValidationException } from "../errors/AppExceptions.js";

export class DataValidator {
  static requireObject(value, label = "данные") {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new ValidationException(`Некорректный формат поля «${label}».`);
    }
  }

  static requireString(value, label, minLen = 1, maxLen = 120) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new ValidationException(`Поле «${label}» обязательно для заполнения.`);
    }
    const clean = value.trim();
    if (clean.length < minLen || clean.length > maxLen) {
      throw new ValidationException(
        `Поле «${label}» должно содержать от ${minLen} до ${maxLen} символов.`
      );
    }
    return clean;
  }

  static validateEmail(email) {
    const clean = DataValidator.requireString(email, "Электронная почта", 5, 120).toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clean)) {
      throw new ValidationException("Некорректный формат электронной почты.");
    }
    return clean;
  }

  static validatePassword(password) {
    if (typeof password !== "string" || password.length < APP_CONFIG.MIN_PASSWORD_LENGTH) {
      throw new ValidationException(
        `Пароль должен содержать минимум ${APP_CONFIG.MIN_PASSWORD_LENGTH} символов.`
      );
    }
    if (!/[a-zA-Zа-яА-Я]/.test(password) || !/\d/.test(password)) {
      throw new ValidationException("Пароль должен содержать как буквы, так и цифры.");
    }
    return password;
  }

  static validateServerIp(ip) {
    const clean = DataValidator.requireString(ip, "IP-адрес сервера", 3, 120);
    if (/\s/.test(clean)) {
      throw new ValidationException("IP-адрес сервера не должен содержать пробелы.");
    }
    return clean;
  }

  static validateFiniteNumber(val, label) {
    const num = Number(val);
    if (!Number.isFinite(num)) {
      throw new ValidationException(`Поле «${label}» должно быть числом.`);
    }
    return Math.round(num);
  }

  static validateFiniteRange(val, label, min, max) {
    const num = DataValidator.validateFiniteNumber(val, label);
    if (num < min || num > max) {
      throw new ValidationException(
        `Поле «${label}» должно находиться в диапазоне от ${min} до ${max}.`
      );
    }
    return num;
  }

  static validateNetherConversionAllowed(dimension) {
    if (dimension === "The End") {
      throw new BusinessRuleException("Конвертация портала 1:8 невозможна для измерения The End.");
    }
  }
}
