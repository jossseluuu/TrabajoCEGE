// GENERADO con: python herramientas/generar-finanzas.py
// a partir de «Ceuta Play 2026 Plantilla Financiera FINALV  .xls». No lo edites a mano.

const FINANZAS = {
 "fuente": "Ceuta Play 2026 Plantilla Financiera FINALV  .xls",
 "anios": [
  2027,
  2028,
  2029,
  2030
 ],
 "inversiones": [
  {
   "concepto": "Desarrollo MVP web/PWA",
   "unidades": 1.0,
   "precio": 20000.0,
   "importe": 20000.0
  },
  {
   "concepto": "Portátiles",
   "unidades": 2.0,
   "precio": 1000.0,
   "importe": 2000.0
  },
  {
   "concepto": "Móviles de prueba",
   "unidades": 2.0,
   "precio": 350.0,
   "importe": 700.0
  },
  {
   "concepto": "Periféricos y red",
   "unidades": 1.0,
   "precio": 300.0,
   "importe": 300.0
  }
 ],
 "financiacion": {
  "socios": [
   3000.0,
   3000.0,
   3000.0,
   3000.0
  ],
  "capital": 12000.0,
  "prestamo": 11000.0,
  "totalInversion": 23000.0,
  "amortizacionAnual": 2007.5
 },
 "ingresos": [
  {
   "linea": "Reservas pádel/tenis",
   "unidades": 3650.0,
   "precio": 40.0,
   "total": 146000.0
  },
  {
   "linea": "Piscinas ICD",
   "unidades": 1560.0,
   "precio": 5.0,
   "total": 7800.0
  },
  {
   "linea": "Reservas kayak",
   "unidades": 180.0,
   "precio": 12.0,
   "total": 2160.0
  },
  {
   "linea": "Reservas futbol",
   "unidades": 20.0,
   "precio": 80.0,
   "total": 1600.0
  },
  {
   "linea": "Reservas paddle surf",
   "unidades": 520.0,
   "precio": 45.0,
   "total": 23400.0
  },
  {
   "linea": "Reservas piragüismo",
   "unidades": 180.0,
   "precio": 15.0,
   "total": 2700.0
  }
 ],
 "totalUnidades": 6110.0,
 "totalIngresos": 183660.0,
 "precioMedio": 30.06,
 "gastos": [
  {
   "concepto": "Pasarela sobre GMV",
   "cuenta": 626,
   "periodicidad": "anual",
   "importe": 7256.25,
   "total": 7256.25,
   "fijo": 0.0,
   "variable": 7256.25
  },
  {
   "concepto": "Coworking equipado",
   "cuenta": 621,
   "periodicidad": "mensual",
   "importe": 1250.0,
   "total": 15000.0,
   "fijo": 15000.0,
   "variable": 0.0
  },
  {
   "concepto": "Mantenimiento técnico",
   "cuenta": 622,
   "periodicidad": "mensual",
   "importe": 400.0,
   "total": 4800.0,
   "fijo": 3840.0,
   "variable": 960.0
  },
  {
   "concepto": "Gestoría y asesoría recurrente",
   "cuenta": 623,
   "periodicidad": "mensual",
   "importe": 1000.0,
   "total": 12000.0,
   "fijo": 8400.0,
   "variable": 3600.0
  },
  {
   "concepto": "Seguro RC y ciberriesgo",
   "cuenta": 625,
   "periodicidad": "mensual",
   "importe": 150.0,
   "total": 1800.0,
   "fijo": 1800.0,
   "variable": 0.0
  },
  {
   "concepto": "Software, CRM y bancos",
   "cuenta": 629,
   "periodicidad": "anual",
   "importe": 800.0,
   "total": 800.0,
   "fijo": 800.0,
   "variable": 0.0
  },
  {
   "concepto": "Marketing recurrente",
   "cuenta": 627,
   "periodicidad": "mensual",
   "importe": 1500.0,
   "total": 18000.0,
   "fijo": 14400.0,
   "variable": 3600.0
  },
  {
   "concepto": "Cloud base y telecomunicaciones",
   "cuenta": 629,
   "periodicidad": "mensual",
   "importe": 800.0,
   "total": 9600.0,
   "fijo": 1440.0,
   "variable": 8160.0
  },
  {
   "concepto": "Impuesto estimado",
   "cuenta": 630,
   "periodicidad": "anual",
   "importe": 2470.34,
   "total": 2470.34,
   "fijo": 988.13,
   "variable": 1482.2
  },
  {
   "concepto": "Constitución y legal inicial",
   "cuenta": 623,
   "periodicidad": "anual",
   "importe": 2500.0,
   "total": 2500.0,
   "fijo": 2500.0,
   "variable": 0.0
  },
  {
   "concepto": "Retribución promotor parcial",
   "cuenta": 640,
   "periodicidad": "mensual",
   "importe": 5600.0,
   "total": 67200.0,
   "fijo": 50400.0,
   "variable": 16800.0
  },
  {
   "concepto": "Lanzamiento y onboarding inicial",
   "cuenta": 627,
   "periodicidad": "semestral",
   "importe": 50.0,
   "total": 100.0,
   "fijo": 100.0,
   "variable": 0.0
  },
  {
   "concepto": "Provisión cargas sociales",
   "cuenta": 642,
   "periodicidad": "mensual",
   "importe": 1680.0,
   "total": 20160.0,
   "fijo": 19152.0,
   "variable": 1008.0
  },
  {
   "concepto": "Pérdidas por incidencias",
   "cuenta": 629,
   "periodicidad": "mensual",
   "importe": 150.0,
   "total": 1800.0,
   "fijo": 1620.0,
   "variable": 180.0
  },
  {
   "concepto": "Intereses préstamo",
   "cuenta": 662,
   "periodicidad": "anual",
   "importe": 873.55,
   "total": 873.55,
   "fijo": 873.55,
   "variable": 0.0
  },
  {
   "concepto": "Amortización",
   "cuenta": 681,
   "periodicidad": "anual",
   "importe": 2007.5,
   "total": 2007.5,
   "fijo": 2007.5,
   "variable": 0.0
  }
 ],
 "totales": {
  "gastos": 166367.64,
  "fijos": 123321.19,
  "variables": 43046.45,
  "resultado": 17292.36,
  "costeVariableUnitario": 7.05
 },
 "puntoMuerto": {
  "costesFijos": 123321.19,
  "costeVariableUnitario": 7.05,
  "precio": 30.06,
  "unidades": 5358.6,
  "ingresos": 161073.87,
  "porcentaje": 87.7,
  "tabla": [
   {
    "unidades": 0.0,
    "costesFijos": 123321.19,
    "costesTotales": 123321.19,
    "ingresos": 0.0,
    "beneficio": -123321.19
   },
   {
    "unidades": 436.43,
    "costesFijos": 123321.19,
    "costesTotales": 126395.93,
    "ingresos": 13118.57,
    "beneficio": -113277.36
   },
   {
    "unidades": 872.86,
    "costesFijos": 123321.19,
    "costesTotales": 129470.68,
    "ingresos": 26237.14,
    "beneficio": -103233.54
   },
   {
    "unidades": 1309.29,
    "costesFijos": 123321.19,
    "costesTotales": 132545.43,
    "ingresos": 39355.71,
    "beneficio": -93189.71
   },
   {
    "unidades": 1745.71,
    "costesFijos": 123321.19,
    "costesTotales": 135620.17,
    "ingresos": 52474.29,
    "beneficio": -83145.89
   },
   {
    "unidades": 2182.14,
    "costesFijos": 123321.19,
    "costesTotales": 138694.92,
    "ingresos": 65592.86,
    "beneficio": -73102.06
   },
   {
    "unidades": 2618.57,
    "costesFijos": 123321.19,
    "costesTotales": 141769.67,
    "ingresos": 78711.43,
    "beneficio": -63058.24
   },
   {
    "unidades": 3055.0,
    "costesFijos": 123321.19,
    "costesTotales": 144844.41,
    "ingresos": 91830.0,
    "beneficio": -53014.41
   },
   {
    "unidades": 3491.43,
    "costesFijos": 123321.19,
    "costesTotales": 147919.16,
    "ingresos": 104948.57,
    "beneficio": -42970.59
   },
   {
    "unidades": 3927.86,
    "costesFijos": 123321.19,
    "costesTotales": 150993.91,
    "ingresos": 118067.14,
    "beneficio": -32926.76
   },
   {
    "unidades": 4364.29,
    "costesFijos": 123321.19,
    "costesTotales": 154068.65,
    "ingresos": 131185.71,
    "beneficio": -22882.94
   },
   {
    "unidades": 4800.71,
    "costesFijos": 123321.19,
    "costesTotales": 157143.4,
    "ingresos": 144304.29,
    "beneficio": -12839.11
   },
   {
    "unidades": 5237.14,
    "costesFijos": 123321.19,
    "costesTotales": 160218.14,
    "ingresos": 157422.86,
    "beneficio": -2795.29
   },
   {
    "unidades": 5673.57,
    "costesFijos": 123321.19,
    "costesTotales": 163292.89,
    "ingresos": 170541.43,
    "beneficio": 7248.54
   },
   {
    "unidades": 6110.0,
    "costesFijos": 123321.19,
    "costesTotales": 166367.64,
    "ingresos": 183660.0,
    "beneficio": 17292.36
   }
  ]
 },
 "pyg": [
  {
   "concepto": "Ventas (volumen de reservas)",
   "valores": [
    183660.0,
    211209.0,
    242890.35,
    279323.9
   ],
   "total": false
  },
  {
   "concepto": "Consumos (pasarela de pago)",
   "valores": [
    7256.25,
    8344.69,
    9596.39,
    11035.85
   ],
   "total": false
  },
  {
   "concepto": "Gastos de personal",
   "valores": [
    67300.0,
    77395.0,
    89004.25,
    102354.89
   ],
   "total": false
  },
  {
   "concepto": "Seguros sociales",
   "valores": [
    20160.0,
    23184.0,
    26661.6,
    30660.84
   ],
   "total": false
  },
  {
   "concepto": "Servicios y suministros",
   "valores": [
    62000.0,
    71300.0,
    81995.0,
    94294.25
   ],
   "total": false
  },
  {
   "concepto": "Tributos",
   "valores": [
    2500.0,
    2875.0,
    3306.25,
    3802.19
   ],
   "total": false
  },
  {
   "concepto": "Otros gastos",
   "valores": [
    1800.0,
    2070.0,
    2380.5,
    2737.57
   ],
   "total": false
  },
  {
   "concepto": "Generación bruta de fondos",
   "valores": [
    22643.75,
    26040.31,
    29946.36,
    34438.31
   ],
   "total": true
  },
  {
   "concepto": "Gastos financieros",
   "valores": [
    873.55,
    1004.58,
    1155.27,
    1328.56
   ],
   "total": false
  },
  {
   "concepto": "Cash flow",
   "valores": [
    21770.2,
    25035.73,
    28791.09,
    33109.75
   ],
   "total": true
  },
  {
   "concepto": "Dotación amortizaciones",
   "valores": [
    2007.5,
    2308.62,
    2654.92,
    3053.16
   ],
   "total": false
  },
  {
   "concepto": "Resultado de explotación",
   "valores": [
    19762.7,
    22727.1,
    26136.17,
    30056.6
   ],
   "total": true
  },
  {
   "concepto": "Impuesto sobre beneficios",
   "valores": [
    2470.34,
    2161.55,
    2570.69,
    2945.68
   ],
   "total": false
  },
  {
   "concepto": "Resultado neto",
   "valores": [
    17292.36,
    20565.56,
    23565.48,
    27110.91
   ],
   "total": true
  }
 ],
 "balance": [
  {
   "concepto": "Inmovilizado",
   "valores": [
    28938.5,
    33279.28,
    35166.17,
    40441.09
   ],
   "total": false
  },
  {
   "concepto": "Existencias",
   "valores": [
    150.0,
    172.5,
    198.37,
    228.13
   ],
   "total": false
  },
  {
   "concepto": "Realizable",
   "valores": [
    1102.54,
    1233.08,
    456.26,
    21774.41
   ],
   "total": false
  },
  {
   "concepto": "Disponible",
   "valores": [
    11945.83,
    14791.54,
    45058.63,
    29367.38
   ],
   "total": false
  },
  {
   "concepto": "Total activo",
   "valores": [
    42136.87,
    49476.4,
    80879.43,
    91811.02
   ],
   "total": true
  },
  {
   "concepto": "Recursos propios",
   "valores": [
    29292.36,
    40532.4,
    53458.44,
    68323.38
   ],
   "total": false
  },
  {
   "concepto": "Capital",
   "valores": [
    12000.0,
    12000.0,
    12000.0,
    12000.0
   ],
   "total": false
  },
  {
   "concepto": "Reservas",
   "valores": [
    0.0,
    8646.18,
    18589.29,
    30023.86
   ],
   "total": false
  },
  {
   "concepto": "Pérdidas y ganancias",
   "valores": [
    17292.36,
    19886.22,
    22869.15,
    26299.52
   ],
   "total": false
  },
  {
   "concepto": "Acreedores a largo plazo",
   "valores": [
    9808.51,
    5908.0,
    2872.0,
    0.0
   ],
   "total": false
  },
  {
   "concepto": "Acreedores a corto plazo",
   "valores": [
    3036.0,
    3036.0,
    24549.0,
    27542.95
   ],
   "total": false
  },
  {
   "concepto": "Total pasivo",
   "valores": [
    42136.87,
    49476.4,
    80879.44,
    95866.33
   ],
   "total": true
  }
 ],
 "descuadre": [
  -0.0,
  -0.0,
  -0.0,
  -4055.32
 ],
 "ratios": [
  {
   "grupo": "Financieros",
   "nombre": "Tesorería",
   "valores": [
    4.3,
    5.28,
    1.85,
    1.86
   ],
   "formula": "(Disponible + realizable) / exigible a corto",
   "tipo": "veces"
  },
  {
   "grupo": "Financieros",
   "nombre": "Liquidez",
   "valores": [
    4.35,
    5.34,
    1.86,
    1.87
   ],
   "formula": "Activo circulante / pasivo circulante",
   "tipo": "veces"
  },
  {
   "grupo": "Financieros",
   "nombre": "Autonomía",
   "valores": [
    0.7,
    0.82,
    0.66,
    0.74
   ],
   "formula": "Recursos propios / activo total",
   "tipo": "veces"
  },
  {
   "grupo": "Financieros",
   "nombre": "Endeudamiento",
   "valores": [
    0.44,
    0.22,
    0.51,
    0.4
   ],
   "formula": "Pasivo exigible / recursos propios",
   "tipo": "veces"
  },
  {
   "grupo": "Financieros",
   "nombre": "Fondo de maniobra",
   "valores": [
    10162.37,
    13161.12,
    21164.27,
    27882.29
   ],
   "formula": "Recursos a largo − inmovilizado",
   "tipo": "euros"
  },
  {
   "grupo": "Rentabilidad",
   "nombre": "Rentabilidad financiera",
   "valores": [
    43.1,
    43.6,
    30.6,
    29.7
   ],
   "formula": "(Beneficio + gastos financieros) / recursos totales",
   "tipo": "pct"
  },
  {
   "grupo": "Rentabilidad",
   "nombre": "Rentabilidad de los recursos propios",
   "valores": [
    59.0,
    50.7,
    44.1,
    39.7
   ],
   "formula": "Resultado neto / recursos propios",
   "tipo": "pct"
  },
  {
   "grupo": "Rentabilidad",
   "nombre": "Rentabilidad económica",
   "valores": [
    41.0,
    41.6,
    29.1,
    28.3
   ],
   "formula": "Resultado neto / recursos totales",
   "tipo": "pct"
  },
  {
   "grupo": "Rentabilidad",
   "nombre": "Rentabilidad de las ventas",
   "valores": [
    9.4,
    9.7,
    9.7,
    9.7
   ],
   "formula": "Resultado neto / ventas",
   "tipo": "pct"
  },
  {
   "grupo": "Gestión",
   "nombre": "Productividad",
   "valores": [
    1.26,
    1.26,
    1.26,
    1.26
   ],
   "formula": "Resultado de gestión / gastos de personal",
   "tipo": "veces"
  }
 ],
 "prestamo": {
  "importe": 11000.0,
  "interes": 8.0,
  "anios": 5,
  "pagosAnio": 12,
  "cuota": 223.04,
  "anual": [
   {
    "anio": 2027,
    "intereses": 812.65,
    "amortizacion": 1863.84,
    "pendienteFinal": 9136.16
   },
   {
    "anio": 2028,
    "intereses": 657.95,
    "amortizacion": 2018.53,
    "pendienteFinal": 7117.63
   },
   {
    "anio": 2029,
    "intereses": 490.41,
    "amortizacion": 2186.07,
    "pendienteFinal": 4931.56
   },
   {
    "anio": 2030,
    "intereses": 308.96,
    "amortizacion": 2367.53,
    "pendienteFinal": 2564.03
   },
   {
    "anio": 2031,
    "intereses": 112.47,
    "amortizacion": 2564.01,
    "pendienteFinal": 0.02
   }
  ]
 },
 "van": {
  "tasa": 5.0,
  "van": 55770.87,
  "tir": 66.5,
  "flujos": [
   -28938.5,
   19299.86,
   22194.84,
   25524.07,
   29352.68
  ]
 }
};
