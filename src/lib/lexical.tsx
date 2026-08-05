import React from 'react'

/**
 * Convierte el richText de Payload a JSX, entero en el servidor.
 *
 * No se usa el RichText de @payloadcms/richtext-lexical/react porque sus
 * convertidores por defecto arrastran componentes 'use client' de la cadena
 * de bloques: cada ruta que lo importara se llevaria JavaScript de cliente
 * para renderizar prosa. Aca el contenido es texto, y el presupuesto manda.
 *
 * Los nodos desconocidos se ignoran en silencio: si manana el panel
 * introduce un tipo nuevo, se pierde ese bloque pero la pagina sigue en pie.
 */

// Mapa de bits del formato de texto de Lexical.
const NEGRITA = 1
const ITALICA = 1 << 1
const TACHADO = 1 << 2
const SUBRAYADO = 1 << 3
const CODIGO = 1 << 4

export interface NodoLexical {
  type?: string
  text?: string
  format?: number | string
  tag?: string
  listType?: string
  fields?: { url?: string; newTab?: boolean }
  children?: NodoLexical[]
}

function texto(nodo: NodoLexical, clave: number): React.ReactNode {
  const formato = typeof nodo.format === 'number' ? nodo.format : 0
  let salida: React.ReactNode = nodo.text ?? ''

  if (formato & CODIGO) salida = <code>{salida}</code>
  if (formato & SUBRAYADO) salida = <u>{salida}</u>
  if (formato & TACHADO) salida = <s>{salida}</s>
  if (formato & ITALICA) salida = <em>{salida}</em>
  if (formato & NEGRITA) salida = <strong>{salida}</strong>

  return <React.Fragment key={clave}>{salida}</React.Fragment>
}

function nodos(lista: NodoLexical[] | undefined): React.ReactNode {
  return (lista ?? []).map((n, i) => nodo(n, i))
}

function nodo(n: NodoLexical, clave: number): React.ReactNode {
  switch (n.type) {
    case 'text':
      return texto(n, clave)

    case 'linebreak':
      return <br key={clave} />

    case 'paragraph':
      return <p key={clave}>{nodos(n.children)}</p>

    case 'heading': {
      // Nunca h1: ese lo pone la ruta. Dos h1 en una pagina es una
      // violacion de estructura que axe marca.
      const nivel = n.tag === 'h2' ? 'h2' : n.tag === 'h3' ? 'h3' : 'h4'
      const Etiqueta = nivel as 'h2' | 'h3' | 'h4'
      return <Etiqueta key={clave}>{nodos(n.children)}</Etiqueta>
    }

    case 'list': {
      const Etiqueta = n.listType === 'number' ? 'ol' : 'ul'
      return <Etiqueta key={clave}>{nodos(n.children)}</Etiqueta>
    }

    case 'listitem':
      return <li key={clave}>{nodos(n.children)}</li>

    case 'quote':
      return <blockquote key={clave}>{nodos(n.children)}</blockquote>

    case 'link': {
      const url = n.fields?.url ?? '#'
      const nuevaPestana = n.fields?.newTab === true
      return (
        <a
          key={clave}
          href={url}
          {...(nuevaPestana ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {nodos(n.children)}
        </a>
      )
    }

    default:
      return null
  }
}

export function RichTexto({ contenido }: { contenido: unknown }): React.ReactElement | null {
  if (!contenido || typeof contenido !== 'object') return null

  const raiz = (contenido as { root?: NodoLexical }).root
  if (!raiz || !Array.isArray(raiz.children)) return null

  return <>{nodos(raiz.children)}</>
}
