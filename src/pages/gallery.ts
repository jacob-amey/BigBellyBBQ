import photos from '../data/gallery.json' with { type: 'json' };
import { image, escape } from '../components/layout.js';
export function gallery(): string {
  return `<section class="page-intro wrap">
<p class="eyebrow">From our family album</p>
<div class="intro-row">
<h1>The Big Belly album.
</h1>
<div>
<p>Out by the smoker, behind the serving table, and on the road around Western New York. This is Big Belly BBQ in its element.</p>
<a class="text-link" href="#videos">Watch the video archive ↓</a>
<p class="small">Open any photo to see it in full.</p>
</div>
</div>
</section>
<section class="wrap gallery-grid" aria-label="Big Belly BBQ event photos">${photos
    .map(
      (p, i) => `<figure>
<a class="gallery-link" href="${p.src}" data-gallery data-caption="${escape(p.title)}" aria-label="Open photo ${i + 1}: ${escape(p.title)}">${image(p.thumb, p.alt, i < 3 ? 'fetchpriority="high"' : 'loading="lazy"')}<span class="photo-open" aria-hidden="true">↗</span>
</a>
<figcaption>
<span>${String(i + 1).padStart(2, '0')}</span>${escape(p.title)}</figcaption>
</figure>`,
    )
    .join('')}</section>
 <section id="videos" class="section wrap">
<div class="section-heading">
<div>
<p class="eyebrow">The archives</p>
<h2>Big Belly through the years.</h2>
</div>
<p class="measure">Two original videos from the Big Belly BBQ story.</p>
</div>
<div class="video-grid">${[
    ['bills', 'Bills', 'Big Belly BBQ highlights and event moments captured over the years.'],
    [
      'commercial',
      'Commercial',
      'An original feature spot with the food, service, and personality of Big Belly BBQ.',
    ],
  ]
    .map(
      ([id, title, description]) => `<article>
<video controls preload="none" playsinline poster="images/gallery/${id}-video-poster.jpg" width="1280" height="720" aria-label="${title}: original Big Belly BBQ video">
<source src="videos/${id}-through-the-years.mp4" type="video/mp4">Your browser cannot play this video. <a href="videos/${id}-through-the-years.mp4">Download ${title}</a>.</video>
<h3>${title}</h3>
<p>${description}</p>
<a class="text-link" href="videos/${id}-through-the-years.mp4">Open video file ↗</a>
</article>`,
    )
    .join('')}</div>
<p class="small spaced">Original archive recordings. Captions and transcripts are not yet available.</p>
</section>
 <dialog id="gallery-lightbox" aria-labelledby="lightbox-caption">
<div class="lightbox-top">
<p id="lightbox-position">
</p>
<button type="button" data-close aria-label="Close image">Close ×</button>
</div>
<img id="lightbox-image" alt="" width="1200" height="900">
<p id="image-status" role="status">
</p>
<div class="lightbox-bottom">
<button type="button" data-prev aria-label="Previous image">←</button>
<p id="lightbox-caption" aria-live="polite">
</p>
<button type="button" data-next aria-label="Next image">→</button>
</div>
</dialog>`;
}
