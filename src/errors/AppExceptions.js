/**
 * Иерархия пользовательских исключений приложения MineVault (День 7)
 * BaseAppException -> ValidationException, AuthenticationException,
 *                    AuthorizationException, NotFoundException, BusinessRuleException, StorageException
 */

export class BaseAppException extends Error {
  constructor(userMessage, code = "APP_ERROR", statusCode = 500, internalDetails = null) {
    super(userMessage);
    this.name = this.constructor.name;
    this.userMessage = userMessage; // Безопасное сообщение для пользователя
    this.code = code;
    this.statusCode = statusCode;
    this.internalDetails = internalDetails; // Технические сведения только для логов
    this.timestamp = new Date().toISOString();
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class ValidationException extends BaseAppException {
  constructor(userMessage, field = null, internalDetails = null) {
    super(userMessage, "VALIDATION_ERROR", 400, internalDetails);
    this.field = field;
  }
}

export class AuthenticationException extends BaseAppException {
  constructor(userMessage = "Ошибка аутентификации: неверный логин, пароль или токен сессии.", internalDetails = null) {
    super(userMessage, "AUTHENTICATION_ERROR", 401, internalDetails);
  }
}

export class AuthorizationException extends BaseAppException {
  constructor(userMessage = "Недостаточно прав для выполнения данной операции.", internalDetails = null) {
    super(userMessage, "AUTHORIZATION_ERROR", 403, internalDetails);
  }
}

export class NotFoundException extends BaseAppException {
  constructor(entityName = "Объект", internalDetails = null) {
    super(`${entityName} не найден в системе.`, "NOT_FOUND_ERROR", 404, internalDetails);
    this.entityName = entityName;
  }
}

export class BusinessRuleException extends BaseAppException {
  constructor(userMessage, internalDetails = null) {
    super(userMessage, "BUSINESS_RULE_ERROR", 422, internalDetails);
  }
}

export class StorageException extends BaseAppException {
  constructor(userMessage = "Временная ошибка при работе с хранилищем данных.", internalDetails = null) {
    super(userMessage, "STORAGE_ERROR", 503, internalDetails);
  }
}
