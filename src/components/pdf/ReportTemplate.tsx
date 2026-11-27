import type { ReportePdfProps } from "../../types/reporte";
import logoIzquierda from "../../assets/ITR_png.png";
import logoDerecha from "../../assets/upjr.png";

import {
  Document,
  Font,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

// No partir palabras con guiones al final de línea (evita "acadé-mica")
Font.registerHyphenationCallback((palabra) => [palabra]);

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "Helvetica",
    fontSize: 11,
    backgroundColor: "#FFFFFF",
  },

  // ---------- PORTADA ----------
  coverPage: {
    padding: 50,
    fontFamily: "Helvetica",
    backgroundColor: "#FFFFFF",
    flexDirection: "column",
  },

  coverLogos: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  coverLogoIzquierda: {
    width: 70,
    height: 70,
    objectFit: "contain",
    marginRight: 50,
  },

  coverLogoDerecha: {
    width: 95,
    height: 40,
    objectFit: "contain",
  },

  coverCenter: {
    alignItems: "center",
    marginTop: 70,
  },

  coverTitulo: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
  },

  coverSubtitulo: {
    fontSize: 13,
    color: "gray",
    marginTop: 6,
    marginBottom: 35,
    textAlign: "center",
  },

  coverInfoBox: {
    border: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    padding: 20,
    backgroundColor: "#F8FAFC",
    width: "80%",
  },

  coverFila: {
    flexDirection: "row",
    marginBottom: 12,
  },

  coverEtiqueta: {
    width: 90,
    fontWeight: "bold",
    fontSize: 12,
  },

  coverValor: {
    flex: 1,
    fontSize: 12,
  },

  // ---------- ENCABEZADO (páginas de contenido, se repite en cada una) ----------
  logoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  logoIzquierda: {
    width: 40,
    height: 40,
    objectFit: "contain",
    opacity: 0.35,
  },

  logoDerecha: {
    width: 55,
    height: 25,
    objectFit: "contain",
    opacity: 0.35,
  },

  // Información general
  infoBox: {
    border: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    padding: 12,
    marginBottom: 20,
    backgroundColor: "#F8FAFC",
  },

  fila: {
    flexDirection: "row",
    marginBottom: 8,
  },

  etiqueta: {
    width: 70,
    fontWeight: "bold",
  },

  valor: {
    flex: 1,
  },

  // Actividades

  actividad: {
    border: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    marginBottom: 18,
  },

  actividadHeader: {
    backgroundColor: "#2563EB",
    color: "white",
    padding: 8,
    fontSize: 12,
    fontWeight: "bold",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },

  actividadBody: {
    padding: 12,
  },

  nombreActividad: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 14,
    lineHeight: 1.4,
  },

  estadoTitulo: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 5,
  },

  estadoRealizada: {
    color: "#16A34A",
    fontWeight: "bold",
    marginBottom: 8,
  },

  estadoNo: {
    color: "#DC2626",
    fontWeight: "bold",
    marginBottom: 8,
  },

  observacionTitulo: {
    fontWeight: "bold",
    marginBottom: 4,
    marginTop: 10,
  },

  observacion: {
    border: 1,
    borderColor: "#E5E7EB",
    padding: 8,
    minHeight: 45,
    marginBottom: 10,
  },

  imagenTitulo: {
    fontWeight: "bold",
    marginBottom: 6,
  },

  imagenWrapper: {
    marginBottom: 14,
  },

  imagen: {
    width: "100%",
    height: 320,
    objectFit: "contain",
    border: 1,
    borderColor: "#D1D5DB",
    borderRadius: 4,
    backgroundColor: "#F9FAFB",
  },

  sinImagen: {
    width: 220,
    height: 150,
    border: 1,
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
    color: "gray",
    fontSize: 10,
  },

  // Nombre en el pie de página centrante
  nombrePie: {
    marginTop: 30,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "bold",
  },

  footer: {
    position: "absolute",
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: "center",
    fontSize: 9,
    color: "gray",
  },
});

/**
 * Plantilla oficial del PDF (estándar institucional).
 * El contenido y el formato son los de la versión 1, con estas correcciones:
 * - Las observaciones largas continúan en la página siguiente (antes se cortaban).
 * - No se parten palabras con guiones al final de línea.
 * - El PDF incluye título, autor y asunto en sus propiedades.
 */
export default function ReportTemplate({
  titulo,
  tutor,
  grupo,
  fecha,
  actividades,
}: ReportePdfProps) {
  const actividadesSeleccionadas = actividades.filter(
    (actividad) => actividad.seleccionada
  );

  return (
    <Document
      title={titulo || "Reporte de Tutoría"}
      author={tutor}
      subject={`Reporte de Tutoría - Plan de Acción Tutorial${grupo ? ` - ${grupo}` : ""}`}
      creator="Report System"
      producer="Report System"
      language="es-MX"
    >
      {/* ---------- PÁGINA 1: PORTADA (independiente) ---------- */}
      <Page size="A4" style={styles.coverPage}>
        <View style={styles.coverLogos}>
          <Image src={logoIzquierda} style={styles.coverLogoIzquierda} />
          <Image src={logoDerecha} style={styles.coverLogoDerecha} />
        </View>

        <View style={styles.coverCenter}>
          <Text style={styles.coverTitulo}>REPORTE DE TUTORÍA</Text>
          <Text style={styles.coverSubtitulo}>Plan de Acción Tutorial</Text>

          <View style={styles.coverInfoBox}>
            <View style={styles.coverFila}>
              <Text style={styles.coverEtiqueta}>Título:</Text>
              <Text style={styles.coverValor}>{titulo}</Text>
            </View>

            <View style={styles.coverFila}>
              <Text style={styles.coverEtiqueta}>Tutor:</Text>
              <Text style={styles.coverValor}>{tutor}</Text>
            </View>

            <View style={styles.coverFila}>
              <Text style={styles.coverEtiqueta}>Grupo:</Text>
              <Text style={styles.coverValor}>{grupo}</Text>
            </View>

            <View style={{ ...styles.coverFila, marginBottom: 0 }}>
              <Text style={styles.coverEtiqueta}>Fecha:</Text>
              <Text style={styles.coverValor}>{fecha}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>
          Documento generado automáticamente por Report System
        </Text>
      </Page>

      {/* ---------- PÁGINA(S) SIGUIENTE(S): ACTIVIDADES ---------- */}
      <Page size="A4" style={styles.page}>
        {/* Logos discretos */}
        <View style={styles.logoHeader} fixed>
          <Image src={logoIzquierda} style={styles.logoIzquierda} />
          <Image src={logoDerecha} style={styles.logoDerecha} />
        </View>

        {actividadesSeleccionadas.map((actividad, index) => (
          <View
            key={index}
            style={styles.actividad}
            break={index !== 0}
          >
            <View wrap={false}>
              <Text style={styles.actividadHeader}>
                Actividad {index + 1}
              </Text>

              <View style={{ ...styles.actividadBody, paddingBottom: 0 }}>
                <Text style={styles.nombreActividad}>{actividad.nombre}</Text>

                <Text style={styles.estadoTitulo}>Estado de la actividad</Text>

                <Text
                  style={
                    actividad.realizada
                      ? styles.estadoRealizada
                      : styles.estadoNo
                  }
                >
                  {actividad.realizada ? "Realizada" : "No realizada"}
                </Text>
              </View>
            </View>

            <View style={{ ...styles.actividadBody, paddingTop: 0 }}>
              {/* Las observaciones largas continúan en la página siguiente
                  (antes, con wrap={false}, el texto que no cabía se perdía) */}
              <Text style={styles.observacionTitulo} minPresenceAhead={40}>
                Observaciones
              </Text>
              <View style={styles.observacion}>
                <Text>{actividad.observacion}</Text>
              </View>

              <Text style={styles.imagenTitulo}>Evidencias fotográficas</Text>

              {actividad.imagenes.length > 0 ? (
                actividad.imagenes.map((imagen, i) => (
                  <View key={i} style={styles.imagenWrapper} wrap={false}>
                    <Image src={imagen} style={styles.imagen} />
                  </View>
                ))
              ) : (
                <View style={styles.sinImagen}>
                  <Text>Sin evidencia</Text>
                </View>
              )}
            </View>
          </View>
        ))}
      </Page>
    </Document>
  );
}