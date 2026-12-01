// Fills the Icon button row in /ds.html (inline scripts are blocked by the CSP).
import {icon} from './icons.js';
document.getElementById('icon-buttons').innerHTML=[['back','Terug naar de spellen'],['rules','Spelregels'],['refresh','Opnieuw spelen'],['players','Spelers aanpassen']].map(([n,l])=>`<button class="z-icon-button" aria-label="${l}">${icon(n)}</button>`).join('')+`<button class="z-icon-button" aria-label="Opnieuw spelen" disabled>${icon('refresh')}</button>`;
