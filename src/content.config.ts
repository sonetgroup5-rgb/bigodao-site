import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faq = z.array(z.object({ pergunta: z.string(), resposta: z.string() })).default([]);
const cta = z.object({ texto: z.string().optional(), link: z.string().optional() }).optional();
/** Links internos para "Veja também" (ex.: /cashback/ ou /blog/como-funciona-cashback/). */
const relacionadas = z.array(z.string()).default([]);

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/, 'Use só letras minúsculas, números e hífen'),
    titulo: z.string().max(70),
    descricao: z.string().max(170),
    h1: z.string(),
    nomeCurto: z.string(),
    intro: z.string().optional(),
    tipo: z.enum(['pagina', 'sobre']).default('pagina'),
    rascunho: z.boolean().default(false),
    mostrarDadosEmpresa: z.boolean().default(false),
    dataPublicacao: z.coerce.date(),
    dataAtualizacao: z.coerce.date(),
    cta,
    faq,
    relacionadas,
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/, 'Use só letras minúsculas, números e hífen'),
    titulo: z.string().max(70),
    descricao: z.string().max(170),
    h1: z.string(),
    resumo: z.string(),
    categoria: z.string().default('Guias'),
    imagem: z.string().optional(),
    imagemAlt: z.string().optional(),
    rascunho: z.boolean().default(false),
    dataPublicacao: z.coerce.date(),
    dataAtualizacao: z.coerce.date(),
    cta,
    faq,
    relacionadas,
  }),
});

export const collections = { paginas, blog };
