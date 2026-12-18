# Site Bigodão Bet (bigodao.fyi)

Site em Astro: gera HTML estático com o mesmo layout da página antiga, mais menu, rodapé, páginas de apoio, blog, schema e sitemap automáticos.
O conteúdo é editado pelo painel do Pages CMS (https://app.pagescms.org), sem mexer em código. Mesma base do capita10-site.

## Onde fica cada coisa

| O que | Arquivo | No painel |
|---|---|---|
| Textos, botões (CTAs), promoções, FAQ e SEO da home | `src/data/home.json` | **Home** |
| Dados da empresa, atendimento, menu, rodapé, botão padrão | `src/data/site.json` | **Configurações do site** |
| Páginas (Quem somos, Cashback, Pix, Aviator...) | `src/content/paginas/*.md` | **Páginas** |
| Posts do blog | `src/content/blog/*.md` | **Blog** |
| Imagens | `public/assets/` | botão de mídia |
| Layout da home | `src/pages/index.astro` | (código) |
| Visual (cores, fontes, espaçamentos) | `src/styles/global.css` | (código) |
| Link de campanha `/cadastro/` | `public/_redirects` | (código) |

## Regras automáticas

- **Campo vazio não aparece.** CNPJ, portaria, e-mail etc. só entram no rodapé, na Quem somos e no schema quando preenchidos.
- **Link para página que não existe é escondido.** Menu, rodapé, cartões da home e "Veja também" só mostram páginas publicadas.
- **Rascunho não vai ao ar.** Página ou post com "Rascunho" marcado fica fora do site, do menu e do sitemap.
- **FAQ vira schema sozinho.** O texto visível e o schema FAQPage saem do mesmo campo.
- **Veja também.** Cada página e post tem o campo de links relacionados (até 4), que viram cartões no fim da página. É o que mantém as páginas ligadas entre si.
- **Sitemap** (`/sitemap.xml`) é refeito a cada publicação, com a data de atualização de cada página.
- **pages.dev não indexa.** O endereço de teste `bigodao-site.pages.dev` responde com `noindex`, para não competir com o domínio.

## Configuração no Cloudflare (uma vez só)

1. *Workers & Pages → Create → Pages → Connect to Git*, repositório `bigodao-site`:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Variável de ambiente: `NODE_VERSION` = `24`
2. Testar na URL `bigodao-site.pages.dev`.
3. Domínio: remover `bigodao.fyi` do projeto antigo `bigodao` (upload direto) e adicionar no novo em *Custom domains*. O projeto antigo fica guardado como cópia.
4. Painel: entrar em https://app.pagescms.org com a conta do GitHub e abrir o repositório `bigodao-site`.

## Rotina

Editar no painel → **Save** → o Cloudflare publica sozinho em ~1 minuto.

## Rodar no computador (opcional)

Precisa do Node.js 22.23 ou superior.

```bash
npm install
npm run dev      # abre em http://localhost:4321
npm run build    # gera a pasta dist/
```
