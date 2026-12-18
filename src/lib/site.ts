import site from '../data/site.json';
import { getCollection } from 'astro:content';

export const SITE_URL = site.url.replace(/\/$/, '');
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Páginas em HTML próprio dentro de public/ (fora do painel). Ex.: { caminho: '/promo/', atualizado: '2026-12-18' } */
export const PAGINAS_ESTATICAS: { caminho: string; atualizado: string }[] = [];
export const LOGO = '/assets/logo-bigodao.png';

export const abs = (path: string) => `${SITE_URL}${path}`;
export const temValor = (v: unknown) => typeof v === 'string' ? v.trim() !== '' : v != null;

/** Páginas publicadas (rascunhos ficam de fora do site, do menu e do sitemap). */
export async function paginasPublicadas() {
  return getCollection('paginas', (p) => !p.data.rascunho);
}

/** Posts publicados do blog, do mais novo para o mais antigo. */
export async function postsPublicados() {
  const posts = await getCollection('blog', (p) => !p.data.rascunho);
  return posts.sort((a, b) => +new Date(b.data.dataPublicacao) - +new Date(a.data.dataPublicacao));
}

/** Caminhos internos que existem. Links para páginas que ainda não existem são escondidos. */
export async function caminhosExistentes() {
  const pags = await paginasPublicadas();
  const posts = await postsPublicados();
  return new Set([
    '/',
    ...PAGINAS_ESTATICAS.map((p) => p.caminho),
    ...pags.map((p) => `/${p.data.slug}/`),
    ...(posts.length ? ['/blog/'] : []),
    ...posts.map((p) => `/blog/${p.data.slug}/`),
  ]);
}

/** Normaliza um link interno digitado no painel: "cashback" ou "/cashback" vira "/cashback/". */
export const normalizar = (l: string) => {
  const t = l.trim();
  if (!t || /^[a-z][a-z0-9+.-]*:/i.test(t) || t.startsWith('#')) return t;
  const [c, h] = t.split('#');
  const caminho = ('/' + c.replace(/^\/+|\/+$/g, '') + '/').replace('//', '/');
  return h ? `${caminho}#${h}` : caminho;
};

/** Cartões de "Veja também": resolve os links escolhidos no painel em título + resumo. Links quebrados somem. */
export async function resolverRelacionadas(links: string[], atual: string, limite = 4) {
  const pags = await paginasPublicadas();
  const posts = await postsPublicados();
  const mapa = new Map<string, { link: string; titulo: string; texto: string; tipo: string }>();
  for (const p of pags) mapa.set(`/${p.data.slug}/`, { link: `/${p.data.slug}/`, titulo: p.data.nomeCurto, texto: p.data.descricao, tipo: 'Página' });
  for (const p of posts) mapa.set(`/blog/${p.data.slug}/`, { link: `/blog/${p.data.slug}/`, titulo: p.data.h1, texto: p.data.resumo, tipo: 'Blog' });
  const vistos = new Set([atual]);
  const out = [];
  for (const l of links.map(normalizar)) {
    const item = mapa.get(l);
    if (item && !vistos.has(l)) { out.push(item); vistos.add(l); }
  }
  return out.slice(0, limite);
}

export async function filtrarLinks<T extends { link: string }>(links: T[]) {
  const existe = await caminhosExistentes();
  return links
    .map((l) => ({ ...l, link: normalizar(l.link) }))
    .filter((l) => l.link && (!l.link.startsWith('/') || existe.has(l.link.split('#')[0])));
}

export const dataISO = (d: Date | string) => new Date(d).toISOString().slice(0, 10);
export const dataBR = (d: Date | string) =>
  new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Schema da organização: campos vazios no site.json são omitidos (nunca publica dado em branco). */
export function organizationSchema() {
  const e = site.empresa;
  const a = site.atendimento;
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.nome,
    alternateName: site.nomesAlternativos,
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', '@id': `${SITE_URL}/#logo`, url: abs(LOGO), caption: site.nome },
    image: { '@id': `${SITE_URL}/#logo` },
    description: site.descricao,
    areaServed: { '@type': 'Country', name: 'Brasil' },
    knowsLanguage: 'pt-BR',
  };
  if (temValor(e.razaoSocial)) org.legalName = e.razaoSocial;
  if (temValor(e.cnpj)) org.taxID = e.cnpj;
  if (temValor(e.endereco)) org.address = e.endereco;
  if (temValor(a.email)) {
    org.contactPoint = {
      '@type': 'ContactPoint', contactType: 'customer support', email: a.email,
      availableLanguage: ['Portuguese'], areaServed: 'BR',
    };
  }
  if (temValor(e.portaria)) {
    org.hasCredential = {
      '@type': 'EducationalOccupationalCredential',
      name: `Autorização para exploração de apostas de quota fixa — Portaria SPA/MF nº ${e.portaria}`,
      credentialCategory: 'license',
      recognizedBy: {
        '@type': 'GovernmentOrganization',
        name: 'Secretaria de Prêmios e Apostas do Ministério da Fazenda (SPA/MF)',
        url: 'https://www.gov.br/fazenda/pt-br/composicao/orgaos/secretaria-de-premios-e-apostas',
      },
    };
  }
  const redes = (site.redesSociais as string[]).filter(temValor);
  if (redes.length) org.sameAs = redes;
  return org;
}
