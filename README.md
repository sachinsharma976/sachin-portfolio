# Sachin Sharma, Portfolio

Personal portfolio of **Sachin Sharma**, a senior full stack engineer in Gurgaon, India with 5+ years of experience in React, Next.js, Node.js and AI-powered product features (LLMs, RAG, voice agents).

![Hero section of the portfolio](docs/hero.jpg)

## About

A single-page site covering who I am, what I've built and how to reach me:

- **Hero:** a terminal-style intro, a portrait that tilts with the mouse, and key numbers
- **Selected work:** AI products, Web3 platforms and shared tooling, as a file list with a reading pane
- **Skills, process and about:** what I do well, how I work, and a short bio
- **Résumé and FAQ:** experience timeline, tools, and answers to common questions
- **Contact:** email, WhatsApp and LinkedIn

## Built with

Plain HTML, CSS and a little vanilla JavaScript. No framework, no build step, no dependencies.

- Fonts from Google Fonts: Instrument Serif, IBM Plex Sans, JetBrains Mono
- Typed intro, 3D portrait tilt, project tabs, block cursor and command palette done with CSS and `requestAnimationFrame`
- Respects `prefers-reduced-motion` and works without JavaScript

## SEO

Title and description tags, canonical URL, Open Graph and Twitter cards, JSON-LD structured data (`Person`, `ProfilePage`, `FAQPage`), `robots.txt`, `sitemap.xml` and an `llms.txt` summary. The portrait is served as WebP for fast loading.

## Project structure

```
index.html          page markup, meta tags and structured data
styles.css          all styles
main.js             animations and interactions
portrait.webp       hero portrait (transparent cut-out)
og-image.jpg        social share image
robots.txt, sitemap.xml, site.webmanifest, llms.txt
docs/hero.jpg       screenshot used in this README
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Connect

- LinkedIn: [sachinsharma976](https://www.linkedin.com/in/sachinsharma976/)
- GitHub: [sachinsharma976](https://github.com/sachinsharma976)

## Credits

The design is my own: an editor and terminal concept (file-tree navigation, a typed intro, project tabs, a command palette on Ctrl/Cmd+K) in a cream and deep green palette. The copy, project content and portrait are mine too.
