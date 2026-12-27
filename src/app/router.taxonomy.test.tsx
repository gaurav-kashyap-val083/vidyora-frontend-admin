import { isValidElement } from 'react';
import { Navigate } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { router } from '@/app/router';

function findRoutePath(routes: typeof router.routes, target: string): unknown {
  for (const route of routes) {
    if (route.path === target) {
      return route.element;
    }
    if (route.children) {
      const nested = findRoutePath(route.children, target);
      if (nested) {
        return nested;
      }
    }
  }
  return undefined;
}

describe('admin router taxonomy redirect', () => {
  it('registers /taxonomy as a redirect to /categories', () => {
    const element = findRoutePath(router.routes, 'taxonomy');
    expect(element).toBeDefined();
    expect(isValidElement(element)).toBe(true);
    if (isValidElement(element)) {
      expect(element.type).toBe(Navigate);
      expect(element.props).toMatchObject({ to: '/categories', replace: true });
    }
  });
});
