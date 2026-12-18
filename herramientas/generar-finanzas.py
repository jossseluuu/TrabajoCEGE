"""Genera public/js/finanzas.js a partir de la plantilla financiera (.xls).

    pip install xlrd
    python herramientas/generar-finanzas.py ["ruta/a/la plantilla.xls"]

Sin argumento busca en la raíz del proyecto el primer archivo que empiece por
"Ceuta Play" y termine en ".xls". Vuelve a ejecutarlo cada vez que cambie la
plantilla: la página plan-financiero.html lee solo finanzas.js.

Las celdas se leen por su posición en cada hoja (filas y columnas contadas
desde 0, como en xlrd). Si alguien mueve filas en la plantilla, ajusta las
posiciones de este archivo.
"""
import json
import sys
from pathlib import Path

import xlrd

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "public" / "js" / "finanzas.js"
ANIOS = [2027, 2028, 2029, 2030]


def buscar_plantilla():
    if len(sys.argv) > 1:
        return Path(sys.argv[1])
    candidatos = sorted(RAIZ.glob("Ceuta Play*.xls"))
    if not candidatos:
        sys.exit("No encuentro la plantilla .xls en la raíz del proyecto.")
    return candidatos[0]


def num(hoja, fila, col):
    v = hoja.cell_value(fila, col)
    return round(float(v), 2) if v not in ("", None) else 0.0


def bruto(hoja, fila, col):
    v = hoja.cell_value(fila, col)
    return float(v) if v not in ("", None) else 0.0


def pct(hoja, fila, col):
    return round(bruto(hoja, fila, col) * 100, 1)


def txt(hoja, fila, col):
    return str(hoja.cell_value(fila, col)).strip()


def main():
    ruta = buscar_plantilla()
    libro = xlrd.open_workbook(str(ruta))
    h = libro.sheets()

    # 1 · Inversiones y financiación
    inv = h[0]
    inversiones = []
    for f in range(13, 22):
        concepto = txt(inv, f, 3)
        importe = num(inv, f, 8)
        if concepto and importe:
            inversiones.append({"concepto": concepto, "unidades": num(inv, f, 2),
                                "precio": num(inv, f, 7), "importe": importe})
    socios = [num(inv, f, 3) for f in range(41, 46) if num(inv, f, 3)]
    financiacion = {"socios": socios, "capital": num(inv, 46, 3), "prestamo": num(inv, 44, 5),
                    "totalInversion": num(inv, 22, 8), "amortizacionAnual": num(inv, 36, 8)}

    # 2 · Ingresos (volumen de reservas) por línea
    ing = h[1]
    ingresos = []
    for f in range(3, 11):
        nombre = txt(ing, f, 1)
        total = num(ing, f, 12)
        if nombre and nombre != "0.0" and total:
            ingresos.append({"linea": nombre, "unidades": num(ing, f, 10),
                             "precio": num(ing, f, 11), "total": total})
    totalUnidades = num(ing, 11, 10)
    totalIngresos = num(ing, 11, 12)
    precioMedio = num(ing, 12, 12)

    # 3 · Gastos fijos y variables
    gi = h[2]
    gastos = []
    for f in range(15, 33):
        concepto = txt(gi, f, 3)
        total = num(gi, f, 6)
        if concepto and total:
            gastos.append({"concepto": concepto, "cuenta": int(num(gi, f, 2)), "periodicidad": txt(gi, f, 5),
                           "importe": num(gi, f, 4), "total": total, "fijo": num(gi, f, 8), "variable": num(gi, f, 9)})
    totales = {"gastos": num(gi, 34, 6), "fijos": num(gi, 34, 8), "variables": num(gi, 34, 9),
               "resultado": num(gi, 36, 6), "costeVariableUnitario": num(gi, 36, 9)}

    # 4 · Punto muerto
    pm = h[3]
    puntoMuerto = {"costesFijos": num(pm, 3, 7), "costeVariableUnitario": num(pm, 5, 7),
                   "precio": num(pm, 7, 7), "unidades": num(pm, 9, 7), "ingresos": num(pm, 11, 7),
                   "porcentaje": pct(pm, 31, 7),
                   "tabla": [{"unidades": num(pm, f, 3), "costesFijos": num(pm, f, 4),
                              "costesTotales": num(pm, f, 6), "ingresos": num(pm, f, 8),
                              "beneficio": num(pm, f, 9)} for f in range(14, 29)]}

    # 5 · Cuenta de pérdidas y ganancias y balance
    bp = h[4]
    filas_pyg = [(40, "Ventas (volumen de reservas)"), (42, "Consumos (pasarela de pago)"),
                 (46, "Gastos de personal"), (47, "Seguros sociales"), (48, "Servicios y suministros"),
                 (49, "Tributos"), (50, "Otros gastos"), (51, "Generación bruta de fondos"),
                 (52, "Gastos financieros"), (53, "Cash flow"), (54, "Dotación amortizaciones"),
                 (55, "Resultado de explotación"), (57, "Impuesto sobre beneficios"), (58, "Resultado neto")]
    pyg = [{"concepto": nombre, "valores": [num(bp, f, c) for c in range(2, 6)],
            "total": f in (51, 53, 55, 58)} for f, nombre in filas_pyg]
    filas_balance = [(5, "Inmovilizado"), (13, "Existencias"), (14, "Realizable"), (17, "Disponible"),
                     (20, "Total activo"), (23, "Recursos propios"), (24, "Capital"), (25, "Reservas"),
                     (26, "Pérdidas y ganancias"), (28, "Acreedores a largo plazo"),
                     (31, "Acreedores a corto plazo"), (35, "Total pasivo")]
    balance = [{"concepto": nombre, "valores": [num(bp, f, c) for c in range(2, 6)],
                "total": f in (20, 35)} for f, nombre in filas_balance]
    descuadre = [num(bp, 37, c) for c in range(2, 6)]

    # 6-8 · Ratios
    af, ar, ag = h[5], h[6], h[7]
    ratios = [
        {"grupo": "Financieros", "nombre": "Tesorería", "valores": [num(af, 4, c) for c in range(1, 5)],
         "formula": "(Disponible + realizable) / exigible a corto", "tipo": "veces"},
        {"grupo": "Financieros", "nombre": "Liquidez", "valores": [num(af, 6, c) for c in range(1, 5)],
         "formula": "Activo circulante / pasivo circulante", "tipo": "veces"},
        {"grupo": "Financieros", "nombre": "Autonomía", "valores": [num(af, 8, c) for c in range(1, 5)],
         "formula": "Recursos propios / activo total", "tipo": "veces"},
        {"grupo": "Financieros", "nombre": "Endeudamiento", "valores": [num(af, 11, c) for c in range(1, 5)],
         "formula": "Pasivo exigible / recursos propios", "tipo": "veces"},
        {"grupo": "Financieros", "nombre": "Fondo de maniobra", "valores": [num(af, 16, c) for c in range(1, 5)],
         "formula": "Recursos a largo − inmovilizado", "tipo": "euros"},
        {"grupo": "Rentabilidad", "nombre": "Rentabilidad financiera", "valores": [pct(ar, 5, c) for c in range(2, 6)],
         "formula": "(Beneficio + gastos financieros) / recursos totales", "tipo": "pct"},
        {"grupo": "Rentabilidad", "nombre": "Rentabilidad de los recursos propios", "valores": [pct(ar, 8, c) for c in range(2, 6)],
         "formula": "Resultado neto / recursos propios", "tipo": "pct"},
        {"grupo": "Rentabilidad", "nombre": "Rentabilidad económica", "valores": [pct(ar, 11, c) for c in range(2, 6)],
         "formula": "Resultado neto / recursos totales", "tipo": "pct"},
        {"grupo": "Rentabilidad", "nombre": "Rentabilidad de las ventas", "valores": [pct(ar, 17, c) for c in range(2, 6)],
         "formula": "Resultado neto / ventas", "tipo": "pct"},
        {"grupo": "Gestión", "nombre": "Productividad", "valores": [num(ag, 17, c) for c in range(2, 6)],
         "formula": "Resultado de gestión / gastos de personal", "tipo": "veces"},
    ]

    # 9 · Préstamo (sistema francés). Cada fila de la hoja es un mes: capital
    # vivo al empezar, intereses y amortización de ese mes.
    pr = h[8]
    prestamo = {"importe": num(pr, 5, 2), "interes": num(pr, 6, 2), "anios": int(num(pr, 7, 2)),
                "pagosAnio": int(num(pr, 8, 2)), "cuota": num(pr, 11, 7)}
    meses = [{"intereses": num(pr, f, 8), "amortizacion": num(pr, f, 9)} for f in range(11, 71)]
    anual = []
    pendiente = prestamo["importe"]
    for a in range(prestamo["anios"]):
        tramo = meses[a * 12:(a + 1) * 12]
        amort = round(sum(m["amortizacion"] for m in tramo), 2)
        pendiente = round(pendiente - amort, 2)
        anual.append({"anio": 2027 + a, "intereses": round(sum(m["intereses"] for m in tramo), 2),
                      "amortizacion": amort, "pendienteFinal": max(pendiente, 0)})
    prestamo["anual"] = anual

    # 10 · VAN y TIR
    vt = h[9]
    van = {"tasa": pct(vt, 4, 14), "van": num(vt, 4, 16), "tir": pct(vt, 2, 16),
           "flujos": [num(vt, 4, c) for c in (2, 4, 6, 8, 10)]}

    datos = {
        "fuente": ruta.name, "anios": ANIOS, "inversiones": inversiones,
        "financiacion": financiacion, "ingresos": ingresos, "totalUnidades": totalUnidades,
        "totalIngresos": totalIngresos, "precioMedio": precioMedio, "gastos": gastos, "totales": totales,
        "puntoMuerto": puntoMuerto, "pyg": pyg, "balance": balance, "descuadre": descuadre,
        "ratios": ratios, "prestamo": prestamo, "van": van,
    }
    cabecera = ("// GENERADO con: python herramientas/generar-finanzas.py\n"
                f"// a partir de «{ruta.name}». No lo edites a mano.\n\n")
    SALIDA.write_text(cabecera + "const FINANZAS = " + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n",
                      encoding="utf-8")
    print(f"finanzas.js generado desde {ruta.name}: volumen {totalIngresos:.0f} €, "
          f"resultado {totales['resultado']:.2f} €, VAN {van['van']:.0f} €, TIR {van['tir']} %")


if __name__ == "__main__":
    main()
