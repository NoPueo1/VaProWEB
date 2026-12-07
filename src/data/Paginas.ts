export interface Pagina {
  nombre: string;
  ruta: string;
}

export const PAGINAS: Pagina[] = [
  {
    nombre: "Tienda",
    ruta: "/",
  },
  {
    nombre: "Blog",
    ruta: "/blog",
  },
  {
    nombre: "Nosotros",
    ruta: "/nosotros",
  },
  {
    nombre: "Contacto",
    ruta: "/contacto",
  },
];
