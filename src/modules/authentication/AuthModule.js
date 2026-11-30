import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { hashPassword, verifyPassword } from "../../utils/cryptoHelper.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";
import { DataValidator } from "../../validators/DataValidator.js";
import { AuthenticationException, BusinessRuleException } from "../../errors/AppExceptions.js";

export class AuthModule {
  registerUser(userData) {
    dbStorage.ensureConnected();
    DataValidator.requireObject(userData, "данные регистрации");

    const username = DataValidator.requireString(userData.username, "Имя пользователя", 3, 50);
    const email = DataValidator.validateEmail(userData.email);
    const password = DataValidator.validatePassword(userData.password);

    const exists = dbStorage.users.some(
      (u) => u.email === email || u.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      throw new BusinessRuleException(
        "Пользователь с таким именем или электронной почтой уже зарегистрирован.",
        { username, email }
      );
    }

    const newUser = {
      id: crypto.randomUUID(),
      username,
      email,
      passwordHash: hashPassword(password),
      role: "Player",
      themeSettings: { ...APP_CONFIG.DEFAULT_THEME }
    };

    dbStorage.users.push(newUser);
    logger.info("User registered successfully", { userId: newUser.id, username: newUser.username });

    const { passwordHash, ...safeUser } = newUser;
    return safeUser;
  }

  loginUser(login, password) {
    dbStorage.ensureConnected();
    const cleanLogin = DataValidator.requireString(login, "Логин или Email", 3, 100);
    if (typeof password !== "string" || password.length === 0) {
      throw new AuthenticationException("Необходимо указать логин и пароль.");
    }

    const user = dbStorage.users.find(
      (u) => u.email === cleanLogin.toLowerCase() || u.username.toLowerCase() === cleanLogin.toLowerCase()
    );
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new AuthenticationException(
        "Неверный логин или пароль.",
        { attemptedLogin: cleanLogin }
      );
    }

    const token = `mv_jwt_${crypto.randomBytes(12).toString("hex")}`;
    const session = {
      token,
      userId: user.id,
      username: user.username,
      role: user.role,
      createdAt: new Date().toISOString()
    };
    dbStorage.sessions.set(token, session);
    logger.info("User logged in", { userId: user.id, username: user.username });
    return session;
  }

  validateSession(token) {
    dbStorage.ensureConnected();
    if (typeof token !== "string" || !token.trim()) {
      throw new AuthenticationException("Требуется авторизация для выполнения операции.");
    }
    const session = dbStorage.sessions.get(token);
    if (!session) {
      throw new AuthenticationException("Сессия недействительна или срок её действия истёк.");
    }
    return session;
  }
}
