# Efatá Lava Jato

Site do Efatá Lava Jato (antes Almeida Detail), em HTML, CSS e JavaScript puro.
Publicado pelo GitHub Pages a partir da branch `main`.

## O que mudar e onde

| Quero mudar | Arquivo |
|---|---|
| Instagram, WhatsApp, endereço, horário | `config.js` |
| Preços e nomes das lavagens | a lista `tabela` no `index.html` (o formulário lê de lá) |
| Fotos da galeria | pasta `img/` e a lista `fotos` no `index.html` |
| Antes e depois | os blocos `comparar` no `index.html` (duas fotos no mesmo enquadramento) |
| Vídeos | pasta `video/` (MP4 sem som e a capa em JPG) |
| Cores | o começo do `styles.css` |

O agendamento abre o WhatsApp do `config.js` com a mensagem pronta.
Se o número ficar vazio, a mensagem é copiada e o Direct do Instagram é aberto.
Se o número mudar, atualize também o que aparece no `index.html` para quem está sem JavaScript.

As placas dos clientes foram cobertas nas fotos. Faça o mesmo antes de publicar fotos novas.

## Ver no computador

Abra a pasta no VS Code e use a extensão Live Server, ou rode `python -m http.server`.

## Créditos

Fontes Anton e Montserrat (licença em `fonts/LICENCA.txt`).
Animações baseadas em [transitions.dev](https://transitions.dev).
