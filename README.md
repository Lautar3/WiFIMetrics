# 📡 WiFiMetrics

**Calculadora de Presupuesto de Enlace RF y Propagación Inalámbrica (100 % Offline)**

Aplicación móvil desarrollada en **React Native (Expo)** como **Trabajo Final Integrador (TFI)** para la cátedra **Comunicación de Datos — Unidad 3 (Atenuación, Distorsión y Ruido)** de la **Universidad Tecnológica Nacional (UTN) — Facultad Regional Tucumán (Extensión Áulica Concepción)**.

---

## 🎯 Objetivo del Proyecto

Trasladar los modelos matemáticos de propagación inalámbrica, atenuación y ruido térmico vistos en la Unidad 3 a una herramienta móvil portátil, didáctica y sin dependencia de conexión a internet, permitiendo diseñar enlaces WiFi, validar casos prácticos de cátedra y exportar reportes técnicos documentados.

---

## ✨ Funcionalidades Principales

* **Simulador de Presupuesto de Enlace (Link Budget):**
  * Cálculo en tiempo real de **PIRE**, Pérdida en Espacio Libre ($L_0$), atenuación por obstáculos físicos, **RSSI**, **Margen de Recepción**, **Ruido Térmico** ($N$) y **SNR**.
  * **Validación de viabilidad (`GO / NO-GO`)** comparando la potencia recibida contra la sensibilidad del receptor ($S_{RX}$).
  * **Acordeón "Ver cálculo paso a paso":** desarrollo numérico en vivo con los valores cargados reemplazados en cada ecuación.
  * **Presets de cátedra:** carga instantánea de los casos prácticos de referencia (**Ejemplo 09** y **Ejemplo 10**).
  * **Barra superior fija (*sticky*):** muestra RSSI, margen y estado en vivo al desplazarse por la sección de obstáculos.
  * **Ayuda contextual (`ⓘ`):** explicaciones físicas breves sobre PIRE, $L_0$, sensibilidad y ancho de banda.
* **Gráficos Interactivos:**
  * Curva comparativa de **Potencia Recibida vs. Distancia** ($2.4\text{ GHz}$ vs. $5.0\text{ GHz}$) con cálculo de alcance máximo efectivo.
  * **Gráfico de cascada** etapa por etapa desde la potencia del transmisor ($P_t$) hasta el nivel en el receptor ($RSSI$) frente al umbral de corte.
* **Conversor RF y Regla del 3 y del 10:**
  * Conversión bidireccional entre potencia absoluta (**mW / W $\leftrightarrow$ dBm**) y relaciones relativas (**veces $\leftrightarrow$ dB**), acompañada de tarjeta de referencia rápida.
* **Guía Teórica (Unidad 3):**
  * Resumen de ecuaciones fundamentales con notación matemática limpia, interpretación física, tabla de referencia RSSI y tabla de atenuación típica de materiales.
* **Exportación de Reporte Técnico en PDF:**
  * Generación offline de un documento PDF con los parámetros del enlace, desglose en cascada, ruido térmico, SNR y ecuaciones aplicadas.
* **Interfaz Adaptativa:**
  * Selector de **Modo Claro / Modo Oscuro** persistente y soporte completo de zona segura (*Safe Area*) en Android.

---

## 📐 Modelos Matemáticos Implementados

* **Decibel relativo y potencia absoluta:**
  $$\text{dB} = 10 \cdot \log_{10}\left(\frac{P_o}{P_i}\right) \qquad P(\text{dBm}) = 10 \cdot \log_{10}\left(\frac{P_{\text{mW}}}{1\text{ mW}}\right)$$
* **PIRE (Potencia Isotrópica Radiada Equivalente):**
  $$\text{PIRE} = P_t - L_{\text{cable TX}} + G_{\text{amp}} + G_t$$
* **Pérdida en el Espacio Libre ($L_0$ — Ecuación de Friis):**
  $$L_0 = 92.44 + 20 \cdot \log_{10}(f_{\text{GHz}}) + 20 \cdot \log_{10}(d_{\text{km}})$$
* **Presupuesto de Enlace (RSSI) y Margen:**
  $$\text{RSSI} = \text{PIRE} - L_0 - L_{\text{obs}} + G_r - L_{\text{cable RX}} \qquad \text{Margen} = \text{RSSI} - S_{RX}$$
* **Ruido Térmico (Johnson-Nyquist) y SNR:**
  $$N(\text{W}) = k \cdot T \cdot B \qquad \text{SNR (dB)} = \text{RSSI} - N(\text{dBm})$$

---

## 🛠️ Stack Tecnológico

* **Framework:** React Native + Expo (SDK 58)
* **Visualización:** `react-native-svg`
* **Generación de PDF:** `expo-print` & `expo-sharing`
* **Persistencia y UI:** `@react-native-async-storage/async-storage`, `react-native-safe-area-context`, `@expo/vector-icons`

---

## 🚀 Instalación y Ejecución Local

1. Clonar el repositorio:
   ```bash
   git clone [https://github.com/Lautar3/WIFIMetrics.git](https://github.com/Lautar3/WIFIMetrics.git)
   cd WIFIMetrics