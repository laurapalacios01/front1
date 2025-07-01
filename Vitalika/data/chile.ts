// Datos de regiones y comunas de Chile
// Fuente: "Regiones, provincias y comunas de Chile —.pdf" fileciteturn1file0

export interface Region {
  region: string;
  comunas: string[];
}

export const CHILE_REGIONES: Region[] = [
  {
    region: "Arica y Parinacota",
    comunas: [
      "Arica", "Camarones", "Putre", "General Lagos"
    ]
  },
  {
    region: "Tarapacá",
    comunas: [
      "Iquique", "Alto Hospicio", "Huara", "Camiña", "Colchane", "Pica", "Pozo Almonte"
    ]
  },
  {
    region: "Antofagasta",
    comunas: [
      "Tocopilla", "María Elena", "Calama", "Ollagüe", "San Pedro de Atacama"
    ]
  },
  {
    region: "Atacama",
    comunas: [
      "Chañaral", "Diego de Almagro", "Copiapó", "Caldera", "Tierra Amarilla",
      "Vallenar", "Freirina", "Huasco", "Alto del Carmen"
    ]
  },
  {
    region: "Coquimbo",
    comunas: [
      "La Serena", "La Higuera", "Coquimbo", "Andacollo", "Vicuña", "Paihuano",
      "Ovalle", "Río Hurtado", "Monte Patria", "Combarbalá", "Punitaqui",
      "Illapel", "Salamanca", "Los Vilos", "Canela"
    ]
  },
  {
    region: "Valparaíso",
    comunas: [
      "La Ligua", "Petorca", "Cabildo", "Zapallar", "Papudo",
      "Los Andes", "San Esteban", "Calle Larga", "Rinconada",
      "San Felipe", "Putaendo", "Santa María", "Panquehue", "Llaillay", "Catemu",
      "Quillota", "La Cruz", "Calera", "Nogales", "Hijuelas", "Limache", "Olmué",
      "Valparaíso", "Viña del Mar", "Quintero", "Puchuncaví", "Quilpué", "Villa Alemana", "Casablanca", "Concón", "Juan Fernández",
      "San Antonio", "Cartagena", "El Tabo", "El Quisco", "Algarrobo", "Santo Domingo",
      "Isla de Pascua"
    ]
  },
  {
    region: "Libertador General Bernardo O'Higgins",
    comunas: [
      "Rancagua", "Graneros", "Mostazal", "Codegua", "Machalí", "Olivar", "Requínoa", "Rengo",
      "Malloa", "Quinta de Tilcoco", "San Vicente", "Pichidegua", "Peumo", "Coltauco", "Coinco", "Doñihue", "Las Cabras",
      "San Fernando", "Chimbarongo", "Placilla", "Nancagua", "Chépica", "Santa Cruz", "Lolol", "Pumanque", "Palmilla", "Peralillo",
      "Pichilemu", "Navidad", "Litueche", "La Estrella", "Marchihue", "Paredones"
    ]
  },
  {
    region: "Maule",
    comunas: [
      "Curicó", "Teno", "Romeral", "Molina", "Sagrada Familia", "Hualañé", "Licantén", "Vichuquén", "Rauco",
      "Talca", "Pelarco", "Río Claro", "San Clemente", "Maule", "San Rafael", "Empedrado", "Pencahue", "Constitución", "Curepto",
      "Linares", "Yerbas Buenas", "Colbún", "Longaví", "Parral", "Retiro", "Villa Alegre", "San Javier",
      "Cauquenes", "Pelluhue", "Chanco"
    ]
  },
  {
    region: "Biobío",
    comunas: [
      "Chillán", "San Carlos", "Ñiquén", "San Fabián", "Coihueco", "Pinto", "San Ignacio", "El Carmen", "Yungay", "Pemuco",
      "Bulnes", "Quillón", "Ránquil", "Portezuelo", "Coelemu", "Treguaco", "Cobquecura", "Quirihue", "Ninhue", "San Nicolás", "Chillán Viejo",
      "Alto Biobío", "Los Ángeles", "Cabrero", "Tucapel", "Antuco", "Quilleco", "Santa Bárbara", "Quilaco", "Mulchén", "Negrete", "Nacimiento", "Laja", "San Rosendo", "Yumbel",
      "Concepción", "Talcahuano", "Penco", "Tomé", "Florida", "Hualpén", "Hualqui", "Santa Juana", "Lota", "Coronel", "San Pedro de la Paz", "Chiguayante",
      "Lebu", "Arauco", "Curanilahue", "Los Álamos", "Cañete", "Contulmo", "Tirúa"
    ]
  },
  {
    region: "Araucanía",
    comunas: [
      "Angol", "Renaico", "Collipulli", "Lonquimay", "Curacautín", "Ercilla", "Victoria", "Traiguén", "Lumaco", "Purén", "Los Sauces",
      "Temuco", "Lautaro", "Perquenco", "Vilcún", "Cholchol", "Cunco", "Melipeuco", "Curarrehue", "Pucón", "Villarrica", "Freire", "Pitrufquén", "Gorbea", "Loncoche", "Toltén", "Teodoro Schmidt", "Saavedra", "Carahue", "Nueva Imperial", "Galvarino", "Padre las Casas"
    ]
  },
  {
    region: "Los Ríos",
    comunas: [
      "Valdivia", "Mariquina", "Lanco", "Máfil", "Corral",
      "Panguipulli", "Paillaco", "Ranco", "La Unión", "Futrono", "Río Bueno", "Lago Ranco"
    ]
  },
  {
    region: "Los Lagos",
    comunas: [
      "Osorno", "San Pablo", "Puyehue", "Puerto Octay", "Purranque", "Río Negro", "San Juan de la Costa",
      "Puerto Montt", "Puerto Varas", "Cochamó", "Calbuco", "Maullín", "Los Muermos", "Fresia", "Llanquihue", "Frutillar",
      "Castro", "Ancud", "Quemchi", "Dalcahue", "Curaco de Vélez", "Quinchao", "Puqueldón", "Chonchi", "Queilén", "Quellón",
      "Chaitén", "Hualaihué", "Futaleufú", "Palena"
    ]
  },
  {
    region: "Aysén",
    comunas: [
      "Coyhaique", "Lago Verde", "Aysén", "Cisnes", "Guaitecas",
      "Chile Chico", "Río Ibáñez", "Cochrane", "O'Higgins", "Tortel"
    ]
  },
  {
    region: "Magallanes y Antártica Chilena",
    comunas: [
      "Natales", "Torres del Paine",
      "Punta Arenas", "Río Verde", "Laguna Blanca", "San Gregorio",
      "Porvenir", "Primavera", "Timaukel",
      "Cabo de Hornos", "Antártica"
    ]
  },
  {
    region: "Metropolitana de Santiago",
    comunas: [
      "Santiago", "Independencia", "Conchalí", "Huechuraba", "Recoleta", "Providencia", "Vitacura", "Lo Barnechea", "Las Condes", "Ñuñoa",
      "La Reina", "Macul", "Peñalolén", "La Florida", "San Joaquín", "La Granja", "La Pintana", "San Ramón", "San Miguel", "La Cisterna",
      "El Bosque", "Pedro Aguirre Cerda", "Lo Espejo", "Estación Central", "Cerrillos", "Maipú", "Quinta Normal", "Lo Prado", "Pudahuel",
      "Cerro Navia", "Renca", "Quilicura", "Colina", "Lampa", "Tiltil",
      "Puente Alto", "San José de Maipo", "Pirque",
      "San Bernardo", "Buin", "Paine", "Calera de Tango",
      "Melipilla", "María Pinto", "Curacaví", "Alhué", "San Pedro",
      "Talagante", "Peñaflor", "Isla de Maipo", "El Monte", "Padre Hurtado"
    ]
  }
];
