// The files the compiled code reads at run time, beside it in dist/: the map's page, the views' page
// and their styles. tsc compiles the rest.
import { cpSync } from 'node:fs';

for (const file of ['map/view.html', 'views/page.html', 'views/views.css']) {
  cpSync(new URL(`src/${file}`, import.meta.url), new URL(`dist/${file}`, import.meta.url));
}
