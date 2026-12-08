# Sachin Sharma, Portfolio

Personal portfolio of **Sachin Sharma**, a senior full stack engineer in Gurgaon, India with 5+ years of experience in React, Next.js, Node.js and AI-powered product features (LLMs, RAG, voice agents).

![Hero section of the portfolio](docs/hero.jpg)

## About

A single-page site covering who I am, what I've built and how to reach me:

- **Hero:** big animated name, portrait and an at-a-glance résumé panel
- **Selected work:** AI products, Web3 platforms and shared tooling, in stacking project cards
- **Skills, process and about:** what I do well, how I work, and a short bio
- **Résumé and FAQ:** experience timeline, tools, and answers to common questions
- **Contact:** email, WhatsApp and LinkedIn

## Built with

Plain HTML, CSS and a little vanilla JavaScript. No framework, no build step, no dependencies.

- Fonts from Google Fonts: Inter, Spline Sans Mono, Big Shoulders Display, Mona Sans, Martian Mono
- Scroll reveals, stacking cards and menu animations done with `IntersectionObserver`, CSS transitions and `requestAnimationFrame`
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

The visual design (layout, type and motion) is inspired by [Ashish Tewari's portfolio](https://ashishtewari.in/), credited in the site footer. The copy, project content and portrait are my own.
