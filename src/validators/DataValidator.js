import { APP_CONFIG } from "../../config/appConfig.js";
import { ValidationException, BusinessRuleException } from "../errors/AppExceptions.js";

/**
 * Централизованный валидатор входных данных MineVault (День 7)
 * Проверяет обязательные поля, типы, длины строк, числовые диапазоны, форматы и бизнес-правила.
 */
export class DataValidator {
  static requireObject(payload, entityLabel = "данные запроса") {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new ValidationException(`Не переданы корректные ${entityLabel}.`, "payload", { receivedType: typeof payload });
    }
  }

  static requireString(value, fieldName, minLen, maxLen) {
    if (typeof value !== "string") {
      throw new ValidationException(`Поле «${fieldName}» должно быть строкой.`, fieldName, { receivedType: typeof value });
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new ValidationException(`Поле «${fieldName}» обязательно для заполнения.`, fieldName);
    }
    if (trimmed.length < minLen || trimmed.length > maxLen) {
      throw new ValidationException(
        `Длина поля «${fieldName}» должна составлять от ${minLen} до ${maxLen} символов.`,
        fieldName,
        { length: trimmed.length }
      );
    }
    return trimmed;
  }

  static validateEmail(email) {
    const clean = this.requireString(email, "Электронная почта", 5, 100).toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(clean)) {
      throw new ValidationException("Некорректный формат адреса электронной почты.", "email", { email: clean });
    }
    return clean;
  }

  static validatePassword(password) {
    if (typeof password !== "string" || password.length === 0) {
      throw new ValidationException("Пароль обязателен для заполнения.", "password");
    }
    if (password.length < APP_CONFIG.MIN_PASSWORD_LENGTH || password.length > APP_CONFIG.MAX_PASSWORD_LENGTH) {
      throw new ValidationException(
        `Пароль должен содержать от ${APP_CONFIG.MIN_PASSWORD_LENGTH} до ${APP_CONFIG.MAX_PASSWORD_LENGTH} символов.`,
        "password"
      );
    }
    if (!/[A-Za-zА-Яа-я]/.test(password) || !/\d/.test(password)) {
      throw new ValidationException("Пароль должен содержать хотя бы одну букву и одну цифру.", "password");
    }
    return password;
  }

  static validateServerIp(ip) {
    const clean = this.requireString(ip, "IP-адрес сервера", 3, 120);
    const hostPortRegex = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/;
    if (!hostPortRegex.test(clean)) {
      throw new ValidationException("Некорректный формат IP-адреса или домена сервера.", "serverIp", { ip: clean });
    }
    return clean;
  }

  static validateFiniteRange(value, fieldName, min, max) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new ValidationException(`Значение «${fieldName}» должно быть конечным числом.`, fieldName, { value });
    }
    if (value < min || value > max) {
      throw new ValidationException(
        `Значение «${fieldName}» выходит за допустимые пределы [${min}; ${max}].`,
        fieldName,
        { value }
      );
    }
    return value;
  }

  static validateDimension(dimension) {
    if (!APP_CONFIG.SUPPORTED_DIMENSIONS.includes(dimension)) {
      throw new ValidationException(
        `Недопустимое измерение. Разрешены: ${APP_CONFIG.SUPPORTED_DIMENSIONS.join(", ")}.`,
        "dimension",
        { dimension }
      );
    }
    return dimension;
  }

  static validateNetherConversionAllowed(fromDimension) {
    if (fromDimension === "The End") {
      throw new BusinessRuleException(
        "Конвертация координат 1:8 невозможна для измерения The End.",
        { fromDimension }
      );
    }
    this.validateDimension(fromDimension);
  }
}
