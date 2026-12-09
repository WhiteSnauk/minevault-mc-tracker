export class BaseAppException extends Error {
  constructor(code, userMessage, statusCode = 400, internalDetails = null) {
    super(userMessage);
    this.name = this.constructor.name;
    this.code = code;
    this.userMessage = userMessage;
    this.statusCode = statusCode;
    this.internalDetails = internalDetails;
  }
}

export class ValidationException extends BaseAppException {
  constructor(userMessage, internalDetails = null) {
    super("VALIDATION_ERROR", userMessage, 400, internalDetails);
  }
}

export class AuthenticationException extends BaseAppException {
  constructor(userMessage, internalDetails = null) {
    super("AUTH_ERROR", userMessage, 401, internalDetails);
  }
}

export class AuthorizationException extends BaseAppException {
  constructor(userMessage, internalDetails = null) {
    super("FORBIDDEN", userMessage, 403, internalDetails);
  }
}

export class NotFoundException extends BaseAppException {
  constructor(resourceName = "Ресурс", internalDetails = null) {
    super("NOT_FOUND", `${resourceName} не найден.`, 404, internalDetails);
  }
}

export class BusinessRuleException extends BaseAppException {
  constructor(userMessage, internalDetails = null) {
    super("BUSINESS_RULE_VIOLATION", userMessage, 409, internalDetails);
  }
}
