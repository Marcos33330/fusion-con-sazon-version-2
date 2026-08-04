/**
 * Botón flotante presente en todas las rutas. Abre el chat sin texto
 * precargado: fue una decisión explícita del cliente.
 *
 * Es el único canal de contacto del sitio; no hay formularios.
 */
export function BotonWhatsapp() {
  return (
    <a
      data-whatsapp
      href="https://wa.me/59891842491"
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp"
      aria-label="Escribinos por WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor">
        <path d="M12.04 2A9.9 9.9 0 0 0 2.1 11.9c0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.38a9.9 9.9 0 0 0 4.74 1.21h.01a9.9 9.9 0 0 0 9.9-9.9A9.9 9.9 0 0 0 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.34-.5.05-.98.22-3.3-.7-2.78-1.1-4.55-3.95-4.69-4.13-.14-.19-1.12-1.5-1.12-2.85 0-1.36.71-2.02.96-2.3.25-.27.55-.34.73-.34h.52c.17 0 .4-.06.62.48.24.57.8 1.97.87 2.11.07.14.12.3.02.49-.1.19-.15.3-.29.47-.14.16-.3.37-.43.49-.14.14-.29.29-.12.57.16.27.73 1.2 1.56 1.95 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.17-.2.7-.81.88-1.09.19-.27.37-.23.63-.14.25.1 1.62.76 1.9.9.27.14.46.2.53.31.07.12.07.68-.17 1.35Z" />
      </svg>
    </a>
  )
}
