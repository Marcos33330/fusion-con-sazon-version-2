import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RichTexto } from '@/lib/lexical'

const parrafo = (texto: string, format = 0) => ({
  type: 'paragraph',
  children: [{ type: 'text', text: texto, format }],
})

const doc = (children: unknown[]) => ({ root: { type: 'root', children } })

describe('RichTexto', () => {
  it('devuelve null si no hay contenido', () => {
    const { container } = render(<RichTexto contenido={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('devuelve null si el contenido no tiene la forma esperada', () => {
    const { container } = render(<RichTexto contenido={{ cualquier: 'cosa' }} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renderiza parrafos', () => {
    render(<RichTexto contenido={doc([parrafo('Hola'), parrafo('Chau')])} />)
    expect(screen.getByText('Hola').tagName).toBe('P')
    expect(screen.getByText('Chau')).toBeTruthy()
  })

  it('aplica negrita e italica segun el mapa de bits', () => {
    // Lexical guarda el formato como bits: 1 negrita, 2 italica.
    render(<RichTexto contenido={doc([parrafo('fuerte', 1), parrafo('inclinado', 2)])} />)
    expect(screen.getByText('fuerte').tagName).toBe('STRONG')
    expect(screen.getByText('inclinado').tagName).toBe('EM')
  })

  it('renderiza encabezados con su nivel', () => {
    render(
      <RichTexto
        contenido={doc([
          { type: 'heading', tag: 'h3', children: [{ type: 'text', text: 'Titulo', format: 0 }] },
        ])}
      />,
    )
    expect(screen.getByText('Titulo').tagName).toBe('H3')
  })

  it('renderiza listas', () => {
    render(
      <RichTexto
        contenido={doc([
          {
            type: 'list',
            listType: 'bullet',
            children: [
              { type: 'listitem', children: [{ type: 'text', text: 'uno', format: 0 }] },
              { type: 'listitem', children: [{ type: 'text', text: 'dos', format: 0 }] },
            ],
          },
        ])}
      />,
    )
    expect(screen.getByText('uno').closest('ul')).toBeTruthy()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('renderiza enlaces externos con rel de seguridad', () => {
    render(
      <RichTexto
        contenido={doc([
          {
            type: 'link',
            fields: { url: 'https://example.com', newTab: true },
            children: [{ type: 'text', text: 'ir', format: 0 }],
          },
        ])}
      />,
    )
    const a = screen.getByRole('link', { name: 'ir' })
    expect(a.getAttribute('href')).toBe('https://example.com')
    expect(a.getAttribute('rel')).toContain('noopener')
  })

  it('ignora nodos que no conoce en vez de romper la pagina', () => {
    // El panel puede introducir tipos nuevos. Perder un bloque es molesto;
    // tumbar /nosotros con una excepcion es mucho peor.
    const { container } = render(
      <RichTexto contenido={doc([{ type: 'inventado' }, parrafo('sobrevivo')])} />,
    )
    expect(container.textContent).toBe('sobrevivo')
  })
})
