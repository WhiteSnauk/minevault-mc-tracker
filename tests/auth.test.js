import { describe, it, expect, beforeEach } from "vitest";
import { dbStorage } from "../src/services/storageService.js";
import { AuthModule } from "../src/modules/authentication/AuthModule.js";
import { AuthenticationException, BusinessRuleException } from "../src/errors/AppExceptions.js";

describe("AuthModule", () => {
  let auth;

  beforeEach(() => {
    dbStorage.init();
    auth = new AuthModule();
  });

  it("регистрирует нового пользователя и скрывает хэш пароля", () => {
    const user = auth.registerUser({
      username: "WhiteSnauk",
      email: "snauk@minevault.ru",
      password: "CraftPassword123"
    });
    expect(user.username).toBe("WhiteSnauk");
    expect(user.passwordHash).toBeUndefined();
  });

  it("отклоняет повторную регистрацию с тем же Email", () => {
    auth.registerUser({
      username: "WhiteSnauk",
      email: "snauk@minevault.ru",
      password: "CraftPassword123"
    });
    expect(() =>
      auth.registerUser({
        username: "OtherNick",
        email: "snauk@minevault.ru",
        password: "CraftPassword123"
      })
    ).toThrow(BusinessRuleException);
  });

  it("выдаёт токен при верном пароле и выбрасывает AuthenticationException при неверном", () => {
    auth.registerUser({
      username: "WhiteSnauk",
      email: "snauk@minevault.ru",
      password: "CraftPassword123"
    });
    const session = auth.loginUser("WhiteSnauk", "CraftPassword123");
    expect(session.token).toContain("mv_jwt_");
    expect(() => auth.loginUser("WhiteSnauk", "WrongPass9")).toThrow(AuthenticationException);
  });
});
