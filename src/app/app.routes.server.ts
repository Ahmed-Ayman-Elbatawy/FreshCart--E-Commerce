import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'shop/:id/:slug',
    renderMode: RenderMode.Server,
  },
  {
    path: 'categories/:id/:slug',
    renderMode: RenderMode.Server,
  },
  {
    path: 'brands/:id',
    renderMode: RenderMode.Server,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
