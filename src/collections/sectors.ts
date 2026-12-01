/**
 * Sectores del portfolio: lista CERRADA para el filtro de /trabajo. La industria de cada
 * caso es texto libre y se repite con otro nombre ("Industria alimentaria" y "alimenticia");
 * el sector es la clave que los agrupa. Sin imports: lo leen la coleccion del CMS y la
 * pagina, y ninguno de los dos puede arrastrar al otro.
 */
export const PROJECT_SECTORS = [
  { key: 'gastronomia', label: { es: 'Gastronomía', en: 'Food service' } },
  { key: 'alimentos', label: { es: 'Alimentos y bebidas', en: 'Food and drink' } },
  { key: 'moda', label: { es: 'Moda', en: 'Fashion' } },
  { key: 'retail', label: { es: 'Comercio y productos', en: 'Retail and products' } },
  { key: 'salud', label: { es: 'Salud y bienestar', en: 'Health and wellness' } },
  { key: 'tecnologia', label: { es: 'Tecnología y fintech', en: 'Technology and fintech' } },
  { key: 'educacion', label: { es: 'Educación', en: 'Education' } },
  { key: 'entretenimiento', label: { es: 'Entretenimiento y música', en: 'Entertainment and music' } },
  { key: 'mascotas', label: { es: 'Mascotas', en: 'Pets' } },
  { key: 'inmobiliario', label: { es: 'Inmobiliario y arquitectura', en: 'Real estate and architecture' } },
  { key: 'institucional', label: { es: 'Fundaciones e instituciones', en: 'Foundations and institutions' } },
] as const;

export type ProjectSectorKey = (typeof PROJECT_SECTORS)[number]['key'];
