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

describe('admin router taxonomy routes', () => {
  it('registers /categories as a redirect to /taxonomy', () => {
    const element = findRoutePath(router.routes, 'categories');
    expect(element).toBeDefined();
    expect(isValidElement(element)).toBe(true);
    if (isValidElement(element)) {
      expect(element.type).toBe(Navigate);
      expect(element.props).toMatchObject({ to: '/taxonomy', replace: true });
    }
  });

  it('does not register a /content placeholder route', () => {
    expect(findRoutePath(router.routes, 'content')).toBeUndefined();
  });
});
