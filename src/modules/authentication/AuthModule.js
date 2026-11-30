import crypto from "node:crypto";
import { APP_CONFIG } from "../../../config/appConfig.js";
import { hashPassword, verifyPassword } from "../../utils/cryptoHelper.js";
import { dbStorage } from "../../services/StorageService.js";

/**
 * Модуль 1 (завершённый): Аутентификация, сессии и управление темой профиля (FR-01, FR-02, FR-10)
 */
export class AuthModule {
  registerUser(userData) {
    const { username, email, password } = userData || {};

    if (!username || username.trim().length < 3) {
      throw new Error("Ошибка валидации: никнейм должен содержать минимум 3 символа.");
    }
    if (!email || !email.includes("@")) {
      throw new Error("Ошибка валидации: указан некорректный адрес электронной почты.");
    }
    if (!password || password.length < APP_CONFIG.MIN_PASSWORD_LENGTH) {
      throw new Error(`Ошибка валидации: пароль должен быть не короче ${APP_CONFIG.MIN_PASSWORD_LENGTH} символов.`);
    }

    const exists = dbStorage.users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase() || u.username === username.trim()
    );
    if (exists) {
      throw new Error("Пользователь с таким логином или email уже зарегистрирован.");
    }

    const newUser = {
      id: crypto.randomUUID(),
      username: username.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      role: "Player",
      themeSettings: { ...APP_CONFIG.DEFAULT_THEME }
    };

    dbStorage.users.push(newUser);
    const { passwordHash, ...safeUser } = newUser;
    return safeUser;
  }

  loginUser(login, password) {
    if (!login || !password) {
      throw new Error("Необходимо указать логин и пароль.");
    }

    const user = dbStorage.users.find(
      (u) => u.email === login.trim().toLowerCase() || u.username === login.trim()
    );
    if (!user || !verifyPassword(password, user.passwordHash)) {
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
    return session;
  }

  /**
   * Валидирует токен активной сессии для межмодульных вызовов
   */
  validateSession(token) {
    const session = dbStorage.sessions.get(token);
    if (!session) {
      throw new Error("Ошибка доступа: недействительный или истёкший токен сессии.");
    }
    return session;
  }

  /**
   * Обновляет настройки панорамного фона и фоновой музыки профиля (FR-10)
   */
  updateThemeSettings(token, themePatch) {
    const session = this.validateSession(token);
    const user = dbStorage.users.find((u) => u.id === session.userId);
    user.themeSettings = { ...user.themeSettings, ...themePatch };
    return user.themeSettings;
  }
}
