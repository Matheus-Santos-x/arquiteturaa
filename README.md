# Atelier Terras — Site Modelo de Arquitetura (Alto Padrão)

Site institucional modelo em **React 19 + Vite 7 + GSAP 3 + Lenis 1**, projetado celular-primeiro com duas sequências arquitetônicas frame a frame ligadas ao scroll, efeito portal de abertura, manifesto palavra por palavra, estudo de luz solar interativo (`07h → 21h`), comparador interativo de antes e depois, galeria editorial e briefing com seletor próprio — pronto para publicação na **Cloudflare Workers**.

## Como rodar localmente

```bash
npm install
npm run dev
```

Para conferir a entrega antes de publicar:

```bash
node scripts/checar-entrega.mjs
npm ci
npm run build
```

## Onde editar textos, contatos e SEO

- **Todos os textos, serviços, FAQ, WhatsApp, cidade e Instagram:** [`src/data/site.js`](src/data/site.js)
- **Meta tags estáticas, Open Graph (WhatsApp/Instagram) e JSON-LD (`ProfessionalService` + `FAQPage`):** [`index.html`](index.html)
- **Rastreio e cache Cloudflare:** `public/robots.txt`, `public/sitemap.xml` e `public/_headers`

## Como trocar os vídeos do scroll (ou adicionar modelos 3D)

- Os quadros dos dois vídeos ficam em `public/frames/v1/` (`v1-mobile/`) e `public/frames/v2/` (`v2-mobile/`).
- Para gerar novos quadros a partir de um vídeo `.mp4`:
  ```bash
  ffmpeg -i video.mp4 -vf "fps=10,scale=1280:-1" -c:v libwebp -quality 74 public/frames/v1/%03d.webp
  ffmpeg -i video.mp4 -vf "fps=6,scale=720:-1" -c:v libwebp -quality 70 public/frames/v1-mobile/%03d.webp
  ```
- Caso queira adicionar modelos 3D `.glb` futuramente, comprima antes com `gltf-transform` (`meshopt` + WebP, até 1,5 MB no PC e 0,7 MB em `-mobile.glb`) e coloque em `public/models/`.

## Publicação na Cloudflare Workers

O repositório já possui `wrangler.json` configurado para **Cloudflare Workers** (`assets.directory: "./dist"`):

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
