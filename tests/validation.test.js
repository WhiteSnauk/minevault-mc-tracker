import { describe, it, expect } from "vitest";
import { DataValidator } from "../src/validators/DataValidator.js";
import { ValidationException, BusinessRuleException } from "../src/errors/AppExceptions.js";

describe("DataValidator", () => {
  it("проверяет корректную строку с обрезкой пробелов", () => {
    expect(DataValidator.requireString("  SMP Сезон 4  ", "Название мира", 2, 80)).toBe("SMP Сезон 4");
  });

  it("выбрасывает ValidationException при пустой строке и при нарушении длины", () => {
    expect(() => DataValidator.requireString("   ", "Название мира", 2, 80)).toThrow(ValidationException);
    expect(() => DataValidator.requireString("A", "Название мира", 2, 80)).toThrow(ValidationException);
  });

  it("проверяет граничные значения конечного диапазона", () => {
    expect(DataValidator.validateFiniteRange(-64, "Высота Y", -64, 320)).toBe(-64);
    expect(DataValidator.validateFiniteRange(320, "Высота Y", -64, 320)).toBe(320);
    expect(() => DataValidator.validateFiniteRange(-65, "Высота Y", -64, 320)).toThrow(ValidationException);
    expect(() => DataValidator.validateFiniteRange(321, "Высота Y", -64, 320)).toThrow(ValidationException);
  });

  it("запрещает конвертацию портала 1:8 для измерения The End", () => {
    expect(() => DataValidator.validateNetherConversionAllowed("The End")).toThrow(BusinessRuleException);
  });
});
