import { SlideOptions, Presentation } from './types';

export class PPTEngine {
    private presentation: Presentation;

    constructor(title: string) {
        this.presentation = {
            title,
            slides: []
        };
    }

    /**
     * The core API for building slides incrementally.
     */
    createSlide(options: SlideOptions): this {
        // Apply defaults
        const slide: SlideOptions = {
            ...options,
            layout: options.layout || 'default',
        };

        this.presentation.slides.push(slide);
        return this; // fluent interface
    }

    /**
     * Generates a raw JSON payload that can be parsed by
     * the front-end (React) to render a dynamic carousel/deck.
     */
    exportToJSON(): string {
        return JSON.stringify(this.presentation, null, 2);
    }

    /**
     * MVP: Generates a self-contained HTML presentation.
     * Uses simple vanilla CSS and JavaScript for a basic slide deck behavior.
     */
    exportToHTML(): string {
        const slidesHtml = this.presentation.slides.map((slide, index) => {
            let layoutStyles = 'display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; height: 100vh; padding: 2rem; box-sizing: border-box;';

            if (slide.backgroundColor) {
                layoutStyles += `background-color: ${slide.backgroundColor};`;
            } else {
                layoutStyles += 'background-color: #ffffff;';
            }

            const contentHtml = slide.content.map(c => `<li>${c}</li>`).join('');

            return `
        <div class="slide" id="slide-${index}" style="${layoutStyles} display: ${index === 0 ? 'flex' : 'none'};">
          <h1 style="font-size: 3rem; margin-bottom: 1rem; color: #222;">${slide.title}</h1>
          ${slide.subtitle ? `<h2 style="font-size: 1.5rem; color: #666; font-weight: 300; margin-bottom: 2rem;">${slide.subtitle}</h2>` : ''}
          ${contentHtml ? `<ul style="font-size: 1.5rem; color: #444; text-align: left; max-width: 800px; line-height: 1.6;">${contentHtml}</ul>` : ''}
        </div>
      `;
        }).join('');

        return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>${this.presentation.title}</title>
        <style>
          body { margin: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; overflow: hidden; }
          .slide { animation: fadeIn 0.5s ease-in-out; }
          .controls { position: fixed; bottom: 20px; right: 20px; z-index: 100; }
          button { background: #333; color: white; border: none; padding: 10px 20px; font-size: 1rem; cursor: pointer; border-radius: 4px; margin-left: 10px; }
          button:hover { background: #555; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        </style>
      </head>
      <body>
        ${slidesHtml}
        
        <div class="controls">
          <button onclick="prevSlide()">Prevous</button>
          <button onclick="nextSlide()">Next</button>
        </div>

        <script>
          let currentSlide = 0;
          const totalSlides = ${this.presentation.slides.length};
          
          function showSlide(index) {
            document.querySelectorAll('.slide').forEach((el, i) => {
              el.style.display = (i === index) ? 'flex' : 'none';
            });
          }

          function nextSlide() {
            if (currentSlide < totalSlides - 1) {
              currentSlide++;
              showSlide(currentSlide);
            }
          }

          function prevSlide() {
            if (currentSlide > 0) {
              currentSlide--;
              showSlide(currentSlide);
            }
          }

          // Keyboard support
          document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'Space') nextSlide();
            if (e.key === 'ArrowLeft') prevSlide();
          });
        </script>
      </body>
      </html>
    `;
    }
}
