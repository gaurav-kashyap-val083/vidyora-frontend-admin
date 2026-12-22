import type { RouteObject } from 'react-router-dom';

/** Overview is open to every admin role (finance widgets are gated inside the page). */
export const overviewAdminRoutes: RouteObject[] = [
  {
    index: true,
    lazy: async () => ({ Component: (await import('./OverviewPage')).OverviewPage }),
  },
];
