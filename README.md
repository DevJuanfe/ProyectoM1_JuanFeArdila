# Colorfly Studio, Generador de Paletas de Colores

Aplicación web estática e interactiva desarrollada como MVP para **Colorfly Studio**, permitiendo al equipo de branding generar, visualizar, bloquear y guardar paletas de colores de forma rápida.

**Autor:** Juan Felipe Ardila  
**Demo en producción (GitHub Pages):** *(pega aquí tu URL cuando la actives, ej: https://DevJuanfe.github.io/ProyectoM1_JuanFeArdila)*
## Documentación y Evidencias (Google Drive)

> **Nota sobre la entrega:** En el apartado de entrega únicamente pude pegar el enlace de este repositorio de GitHub, por lo que dejo aquí de forma visible el acceso a la carpeta de Google Drive con la documentación y evidencias del proyecto.
>
> **Enlace a Google Drive:** [Abrir carpeta del Proyecto Integrador M1](https://drive.google.com/drive/folders/1297kPg7ZToptipBfFSFS1_76aBqxHhWX?usp=sharing)  
> **URL directa:** https://drive.google.com/drive/folders/1297kPg7ZToptipBfFSFS1_76aBqxHhWX?usp=sharing


## Funcionalidades implementadas

### Alcance obligatorio
- Generación de paletas aleatorias desde el botón principal **Generar paleta**.
- Selector de tamaño de paleta: **6, 8 o 9 colores** con renderizado dinámico en grilla.
- Soporte para dos formatos de color (**HEX** y **HSL**), mostrando siempre el código HEX en cada tarjeta.
- Microfeedback inmediato mediante notificaciones tipo **toast**.
- Estructura con **HTML5 semántico** (`header`, `main`, `section`, `article`, `footer`).
- Accesibilidad básica: `<label>` asociados, contraste alto en controles y códigos, foco visible con `:focus-visible` y atributos ARIA (`aria-live`, `aria-pressed`).

### Extra points incluidos
1. **Bloqueo de colores:** permite fijar colores individuales para conservarlos al generar una nueva paleta.
2. **Persistencia con `localStorage`:** guardar, recargar y eliminar paletas favoritas desde el navegador.
3. **Animaciones sutiles:** transiciones en tarjetas, botones y aparición del toast.
4. **Copiado al portapapeles:** clic en cualquier muestra de color para copiar su código HEX.
5. **Interfaz limpia:** diseño neutro con CSS puro (Flexbox y Grid) para destacar los colores generados.


## Decisiones técnicas

- **CSS puro en lugar de frameworks (como Bootstrap):** se priorizó CSS externo y organizado con variables (`:root`), Flexbox y CSS Grid para aplicar directamente los fundamentos del módulo y mantener el proyecto liviano.
- **Generación desde HSL y conversión a HEX:** los colores se generan en HSL limitando la saturación (25%–90%) y luminosidad (20%–85%) para evitar extremos poco prácticos en branding (negros o blancos casi puros) y luego se convierten a HEX con una función propia.
- **Accesibilidad en acciones interactivas:** cada muestra de color es un `<button>` real en lugar de un `<div>`, permitiendo copiar colores también usando navegación por teclado (`Tab` + `Enter`).


## Cómo ejecutar en local

1. Clona el repositorio:
   ```bash
   git clone (https://github.com/DevJuanfe/ProyectoM1_JuanFeArdila.git)