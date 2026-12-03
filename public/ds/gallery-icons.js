// Fills the Icon button row in /ds.html (inline scripts are blocked by the CSP).
import {icon, chevron, playersButton} from './icons.js';
document.getElementById('icon-buttons').innerHTML=[['back','Terug naar de spellen'],['rules','Spelregels'],['refresh','Opnieuw spelen'],['players','Spelers'],['playersAdd','Spelers toevoegen'],['close','Sluiten']].map(([n,l])=>`<button class="z-icon-button" aria-label="${l}">${icon(n)}</button>`).join('')+[4,10,0].map(n=>{const b=playersButton(n);return `<button class="z-icon-button" aria-label="${b.label}">${b.html}</button>`;}).join('')+`<button class="z-icon-button" aria-label="Opnieuw spelen" disabled>${icon('refresh')}</button>`;

// Every chevron in the gallery is the same icon (size/icon-m, text/accent).
document.querySelectorAll('[data-chevron]').forEach(el=>{el.outerHTML=chevron;});
