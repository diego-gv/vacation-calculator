// Generado por data/generate_calendars.py. No editar a mano.
const REGIONS = [
  "Andalucía",
  "Aragón",
  "Asturias",
  "Illes Balears",
  "Canarias",
  "Cantabria",
  "Castilla-La Mancha",
  "Castilla y León",
  "Cataluña",
  "Extremadura",
  "Galicia",
  "Comunidad de Madrid",
  "Región de Murcia",
  "Comunidad Foral de Navarra",
  "País Vasco",
  "La Rioja",
  "Comunitat Valenciana",
  "Ceuta",
  "Melilla"
];
const FRIDAY_WEIGHT = 0.875;
const SPECIAL_WEIGHTS = {
  "12-24": 0.5,
  "12-31": 0.5
};
const FIXED_NATIONAL_HOLIDAYS = {
  "01-01": "Año Nuevo",
  "01-06": "Epifanía del Señor",
  "05-01": "Fiesta del Trabajo",
  "08-15": "Asunción de la Virgen",
  "10-12": "Fiesta Nacional de España",
  "11-01": "Todos los Santos",
  "12-06": "Día de la Constitución",
  "12-08": "Inmaculada Concepción",
  "12-25": "Navidad"
};
const CALENDARS = {
  "2026": {
    "source": "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-21667",
    "regions": {
      "Andalucía": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-02-28": {
          "name": "Día de Andalucía",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Aragón": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-23": {
          "name": "San Jorge/Día de Aragón",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Asturias": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-09-08": {
          "name": "Día de Asturias",
          "type": "regional"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Illes Balears": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-02": {
          "name": "Lunes siguiente al Día de les Illes Balears",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        },
        "2026-12-26": {
          "name": "San Esteban",
          "type": "regional"
        }
      },
      "Canarias": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-05-30": {
          "name": "Día de Canarias",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Cantabria": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-07-28": {
          "name": "Día de las Instituciones de Cantabria",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-09-15": {
          "name": "La Bien Aparecida",
          "type": "regional"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Castilla-La Mancha": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-06-04": {
          "name": "Corpus Christi",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Castilla y León": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-23": {
          "name": "Fiesta de Castilla y León",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Cataluña": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-06-24": {
          "name": "San Juan",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-09-11": {
          "name": "Fiesta Nacional de Cataluña",
          "type": "regional"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        },
        "2026-12-26": {
          "name": "San Esteban",
          "type": "regional"
        }
      },
      "Extremadura": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-09-08": {
          "name": "Día de Extremadura",
          "type": "regional"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Galicia": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-06-24": {
          "name": "San Juan",
          "type": "regional"
        },
        "2026-07-25": {
          "name": "Santiago Apóstol/Día Nacional de Galicia",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Comunidad de Madrid": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-05-02": {
          "name": "Fiesta de la Comunidad de Madrid",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Región de Murcia": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-06-09": {
          "name": "Día de la Región de Murcia",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Comunidad Foral de Navarra": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-11-02": {
          "name": "Día siguiente a Todos los Santos",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "País Vasco": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-07-25": {
          "name": "Santiago Apóstol/Día Nacional de Galicia",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "La Rioja": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-06-09": {
          "name": "Día de la Rioja",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Comunitat Valenciana": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-04-06": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-06-24": {
          "name": "San Juan",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-09": {
          "name": "Día de la Comunitat Valenciana",
          "type": "regional"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Ceuta": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-05-27": {
          "name": "Fiesta Sacrificio-Eidul Adha",
          "type": "regional"
        },
        "2026-08-05": {
          "name": "Nuestra Señora de África",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-09-02": {
          "name": "Día de Ceuta",
          "type": "regional"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Melilla": {
        "2026-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2026-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2026-03-20": {
          "name": "Fiesta del Eid Fitr",
          "type": "regional"
        },
        "2026-04-02": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2026-04-03": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2026-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2026-05-27": {
          "name": "Fiesta Sacrificio-Aid al Adha",
          "type": "regional"
        },
        "2026-08-15": {
          "name": "Asunción de la Virgen",
          "type": "national"
        },
        "2026-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2026-12-07": {
          "name": "Lunes siguiente al Día de la Constitución Española",
          "type": "regional"
        },
        "2026-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2026-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      }
    }
  },
  "2027": {
    "source": "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254",
    "regions": {
      "Andalucía": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-01": {
          "name": "Día de Andalucía",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-08-16": {
          "name": "Lunes siguiente a asunción de la Virgen",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Aragón": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-04-23": {
          "name": "San Jorge/Día de Aragón",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-08-16": {
          "name": "Lunes siguiente a asunción de la Virgen",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Asturias": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-08-16": {
          "name": "Lunes siguiente a asunción de la Virgen",
          "type": "regional"
        },
        "2027-09-08": {
          "name": "Día de Asturias",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Illes Balears": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-01": {
          "name": "Día de les Illes Balears",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-03-29": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Canarias": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-08-16": {
          "name": "Lunes siguiente a asunción de la Virgen",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Cantabria": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-07-28": {
          "name": "Día de las Instituciones de Cantabria",
          "type": "regional"
        },
        "2027-09-15": {
          "name": "La Bien Aparecida",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Castilla-La Mancha": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-05-27": {
          "name": "Corpus Christi",
          "type": "regional"
        },
        "2027-05-31": {
          "name": "Día de Castilla-La Mancha",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Castilla y León": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-04-23": {
          "name": "Fiesta de Castilla y León",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-08-16": {
          "name": "Lunes siguiente a asunción de la Virgen",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Cataluña": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-03-29": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-06-24": {
          "name": "Día de San Juan",
          "type": "regional"
        },
        "2027-09-11": {
          "name": "Fiesta Nacional de Cataluña",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Extremadura": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-09-08": {
          "name": "Día de Extremadura",
          "type": "regional"
        },
        "2027-10-11": {
          "name": "Sustitución 15 de agosto",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Galicia": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-05-17": {
          "name": "Día de las Letras Gallegas",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Comunidad de Madrid": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-08-16": {
          "name": "Lunes siguiente a asunción de la Virgen",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Región de Murcia": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-06-09": {
          "name": "Día de la Región de Murcia",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Comunidad Foral de Navarra": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-03-29": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "País Vasco": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-03-29": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-10-07": {
          "name": "Aniversario 1er Gobierno Euskadi",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "La Rioja": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-03-29": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-06-09": {
          "name": "Día de La Rioja",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Comunitat Valenciana": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-19": {
          "name": "San José",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-03-29": {
          "name": "Lunes de Pascua",
          "type": "regional"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-10-09": {
          "name": "Día de la Comunitat Valenciana",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Ceuta": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-05-17": {
          "name": "Eidul Adha-Fiesta Sacrificio",
          "type": "regional"
        },
        "2027-08-05": {
          "name": "Nuestra Señora de África",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      },
      "Melilla": {
        "2027-01-01": {
          "name": "Año Nuevo",
          "type": "national"
        },
        "2027-01-06": {
          "name": "Epifanía del Señor",
          "type": "national"
        },
        "2027-03-10": {
          "name": "Fiesta del Eid Fitr",
          "type": "regional"
        },
        "2027-03-25": {
          "name": "Jueves Santo",
          "type": "regional"
        },
        "2027-03-26": {
          "name": "Viernes Santo",
          "type": "national"
        },
        "2027-05-01": {
          "name": "Fiesta del Trabajo",
          "type": "national"
        },
        "2027-05-17": {
          "name": "Fiesta Sacrificio-Aid Al Adha",
          "type": "regional"
        },
        "2027-10-12": {
          "name": "Fiesta Nacional de España",
          "type": "national"
        },
        "2027-11-01": {
          "name": "Todos los Santos",
          "type": "national"
        },
        "2027-12-06": {
          "name": "Día de la Constitución Española",
          "type": "national"
        },
        "2027-12-08": {
          "name": "Inmaculada Concepción",
          "type": "national"
        },
        "2027-12-25": {
          "name": "Natividad del Señor",
          "type": "national"
        }
      }
    }
  }
};
