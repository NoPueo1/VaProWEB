export interface Pagina {
  nombre: string;
  ruta: string;
}

export const PAGINAS: Pagina[] = [
  {
    nombre: "Página Principal",
    ruta: "/",
  },
  {
    nombre: "Productos",
    ruta: "/productos",
  },
  {
    nombre: "Sobre Nosotros",
    ruta: "/nosotros",
  },
  {
    nombre: "Blog",
    ruta: "/blog",
  },
  {
    nombre: "Contacto",
    ruta: "/contacto",
  },
];
