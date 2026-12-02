'use strict';
/* Morphologies : photos (img/silhouettes/<sexe>-<morpho>.webp) */
function figSvg(sex, mod) { return '<img src="img/silhouettes/' + (sex === 'femme' ? 'femme' : 'homme') + '-' + mod + '.webp" alt="" loading="lazy" draggable="false">'; }
