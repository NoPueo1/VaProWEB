import {
  calcularPrecioOriginal,
  formatoPesos,
  validarCorreo,
  validarPassword,
  validarRut,
} from "../services/validations";

describe("Validaciones de negocio y formato (Anexo 1)", () => {
  it("valida RUN chileno con Módulo 11 sin puntos ni guion", () => {
    expect(validarRut("111111111")).toBe(true);
    expect(validarRut("222222222")).toBe(true);
    expect(validarRut("19011022K")).toBe(true);
    expect(validarRut("11.111.111-1")).toBe(false);
    expect(validarRut("11111111-1")).toBe(false);
    expect(validarRut("111111119")).toBe(false);
    expect(validarRut("12345")).toBe(false);
  });

  it("acepta únicamente correos institucionales permitidos y con usuario válido", () => {
    expect(validarCorreo("admin@duoc.cl")).toBe(true);
    expect(validarCorreo("carlos.vargas@profesor.duoc.cl")).toBe(true);
    expect(validarCorreo("matias.perez@gmail.com")).toBe(true);
    expect(validarCorreo("@duoc.cl")).toBe(false);
    expect(validarCorreo("usuario@yahoo.com")).toBe(false);
    expect(validarCorreo("")).toBe(false);
  });

  it("valida contraseñas de entre 4 y 10 caracteres", () => {
    expect(validarPassword("1234")).toBe(true);
    expect(validarPassword("clave12345")).toBe(true);
    expect(validarPassword("123")).toBe(false);
    expect(validarPassword("12345678901")).toBe(false);
  });

  it("formatea montos en pesos chilenos y precio 0 como GRATIS", () => {
    expect(formatoPesos(0)).toBe("GRATIS");
    expect(formatoPesos(29990)).toContain("29.990");
    expect(calcularPrecioOriginal(20000, 20)).toBe(25000);
  });
});
