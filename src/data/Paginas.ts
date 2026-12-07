export interface Pagina {
  nombre: string;
  ruta: string;
}

export const PAGINAS: Pagina[] = [
  {
    nombre: "Inicio",
    ruta: "/",
  },
  {
    nombre: "Productos",
    ruta: "/productos",
  },
  {
    nombre: "Categorías",
    ruta: "/categorias",
  },
  {
    nombre: "Ofertas",
    ruta: "/ofertas",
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
