import type { APIRoute } from 'astro';
import home from '../data/home.json';
import { paginasPublicadas, postsPublicados, abs, dataISO, PAGINAS_ESTATICAS } from '../lib/site';

export const GET: APIRoute = async () => {
  const pags = await paginasPublicadas();
  const posts = await postsPublicados();
  const ultimoPost = posts.map((p) => dataISO(p.data.dataAtualizacao)).sort().at(-1);
  const urls = [
    { loc: abs('/'), lastmod: dataISO(home.seo.dataAtualizacao) },
    ...PAGINAS_ESTATICAS.map((p) => ({ loc: abs(p.caminho), lastmod: p.atualizado })),
    ...pags.map((p) => ({ loc: abs(`/${p.data.slug}/`), lastmod: dataISO(p.data.dataAtualizacao) })),
    ...(ultimoPost ? [{ loc: abs('/blog/'), lastmod: ultimoPost }] : []),
    ...posts.map((p) => ({ loc: abs(`/blog/${p.data.slug}/`), lastmod: dataISO(p.data.dataAtualizacao) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
