import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from '@babel/parser'
import type { Node } from '@babel/types'
import { describe, expect, it } from 'vitest'

const SOURCE = new URL('../../src', import.meta.url).pathname
const TEXT_ATTRIBUTES = new Set(['aria-label', 'title', 'alt', 'placeholder', 'label'])
const LETTER = /\p{L}/u

const components = readdirSync(SOURCE, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.tsx'))
  .map((path) => [path, readFileSync(join(SOURCE, path), 'utf8')] as const)

function shownLiterals(node: Node | null | undefined): string[] {
  if (!node) return []
  if (node.type === 'StringLiteral') return [node.value]
  if (node.type === 'TemplateLiteral') return node.quasis.map((quasi) => quasi.value.raw)
  if (node.type === 'ConditionalExpression') {
    return [...shownLiterals(node.consequent), ...shownLiterals(node.alternate)]
  }
  if (node.type === 'LogicalExpression') return shownLiterals(node.right)
  return []
}

function isNode(value: unknown): value is Node {
  return typeof value === 'object' && value !== null && 'type' in value
}

function hardcodedTexts(node: unknown): string[] {
  if (Array.isArray(node)) return node.flatMap(hardcodedTexts)
  if (!isNode(node)) return []

  const jsx = node
  const own =
    jsx.type === 'JSXText'
      ? [jsx.value]
      : jsx.type === 'JSXExpressionContainer' && jsx.expression.type !== 'JSXEmptyExpression'
        ? shownLiterals(jsx.expression)
        : jsx.type === 'JSXAttribute' && TEXT_ATTRIBUTES.has(String(jsx.name.name))
          ? jsx.value?.type === 'StringLiteral'
            ? [jsx.value.value]
            : []
          : []
  const nested = Object.entries(jsx)
    .filter(([key]) => key !== 'loc' && !(jsx.type === 'JSXAttribute' && key === 'value'))
    .flatMap(([, child]) => hardcodedTexts(child))
  return [...own.filter((text) => LETTER.test(text)), ...nested]
}

describe('components', () => {
  it.each(components)('%s shows no text outside translations', (_, source) => {
    const ast = parse(source, { sourceType: 'module', plugins: ['jsx', 'typescript'] })

    expect(hardcodedTexts(ast.program.body)).toEqual([])
  })
})
