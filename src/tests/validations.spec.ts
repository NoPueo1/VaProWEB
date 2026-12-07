import {
  formatoPesos,
  porcentajeDescuento,
  validarCorreo,
  validarPassword,
  validarRut,
} from "../services/validations";

describe("Validaciones de negocio y formato", () => {
  it("valida RUN chileno con Módulo 11 sin puntos ni guion", () => {
    expect(validarRut("111111111")).toBe(true);
    expect(validarRut("222222222")).toBe(true);
    expect(validarRut("19011022K")).toBe(true);
    expect(validarRut("11.111.111-1")).toBe(false);
    expect(validarRut("11111111-1")).toBe(false);
    expect(validarRut("111111119")).toBe(false);
    expect(validarRut("12345")).toBe(false);
  });

  it("acepta únicamente correos institucionales permitidos", () => {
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

  it("formatea montos y calcula descuento real solo si precio es menor al normal", () => {
    expect(formatoPesos(0)).toBe("GRATIS");
    expect(formatoPesos(29990)).toContain("29.990");
    expect(porcentajeDescuento(29990, 39990)).toBe(25);
    expect(porcentajeDescuento(44990, 44990)).toBe(0);
  });
});
