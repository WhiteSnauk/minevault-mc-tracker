import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { hashPassword, verifyPassword } from "../../utils/cryptoHelper.js";
import { dbStorage } from "../../services/StorageService.js";
import { logger } from "../../utils/Logger.js";

/**
 * Модуль 1 (после отладки BUG-001 и логирования): Аутентификация и сессии
 */
export class AuthModule {
  registerUser(userData) {
    if (!userData || typeof userData !== "object") {
      logger.warn("Register attempt with empty payload");
      throw new Error("Ошибка валидации: данные регистрации не переданы.");
    }

    const username = typeof userData.username === "string" ? userData.username.trim() : "";
    const email = typeof userData.email === "string" ? userData.email.trim().toLowerCase() : "";
    const password = typeof userData.password === "string" ? userData.password : "";

    if (username.length < 3) {
      logger.warn("Registration rejected: username too short", { username });
      throw new Error("Ошибка валидации: никнейм должен содержать минимум 3 символа.");
    }
    if (!email.includes("@") || !email.includes(".")) {
      logger.warn("Registration rejected: invalid email format");
      throw new Error("Ошибка валидации: указан некорректный адрес электронной почты.");
    }
    if (password.length < APP_CONFIG.MIN_PASSWORD_LENGTH) {
      logger.warn("Registration rejected: weak password");
      throw new Error(`Ошибка валидации: пароль должен быть не короче ${APP_CONFIG.MIN_PASSWORD_LENGTH} символов.`);
    }

    const exists = dbStorage.users.some(
      (u) => u.email === email || u.username.toLowerCase() === username.toLowerCase()
    );
    if (exists) {
      logger.warn("Registration rejected: duplicate user", { username });
      throw new Error("Пользователь с таким логином или email уже зарегистрирован.");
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
    logger.info("New user registered", { userId: newUser.id, username: newUser.username });

    const { passwordHash, ...safeUser } = newUser;
    return safeUser;
  }

  loginUser(login, password) {
    const cleanLogin = typeof login === "string" ? login.trim() : "";
    const cleanPassword = typeof password === "string" ? password : "";

    if (!cleanLogin || !cleanPassword) {
      logger.warn("Login attempt with empty credentials");
      throw new Error("Необходимо указать логин и пароль.");
    }

    const user = dbStorage.users.find(
      (u) => u.email === cleanLogin.toLowerCase() || u.username.toLowerCase() === cleanLogin.toLowerCase()
    );
    if (!user || !verifyPassword(cleanPassword, user.passwordHash)) {
      logger.error("Authentication failed: invalid credentials", { login: cleanLogin });
      throw new Error("Ошибка авторизации: неверный логин или пароль.");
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
    logger.info("User authenticated", { userId: user.id, username: user.username });
    return session;
  }

  validateSession(token) {
    if (typeof token !== "string" || !token.trim()) {
      logger.error("Session validation failed: empty token");
      throw new Error("Ошибка доступа: недействительный или истёкший токен сессии.");
    }
    const session = dbStorage.sessions.get(token);
    if (!session) {
      logger.error("Session validation failed: unknown token");
      throw new Error("Ошибка доступа: недействительный или истёкший токен сессии.");
    }
    return session;
  }
}
