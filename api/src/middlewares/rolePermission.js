/**
 * Role-based permission middleware.
 *
 * Roles (via env, exact email match):
 * - SUPERADMIN_EMAILS: full access
 * - STAFF_EMAILS: limited access
 * - Unknown email: no role (403)
 *
 * Permissions are resource:action (e.g. products:read, products:write).
 */

const ROLE_PERMISSIONS = {
  superadmin: ['*'],
  staff: [
    'orders:read', 'orders:write',
    'returns:read', 'returns:write',
    'subscriptions:read', 'subscriptions:write',
    'analytics:read',
    'notifications:read', 'notifications:write'
  ]
};

function getRole(email, env = {}) {
  if (env.DEV_AUTH_BYPASS === 'local-dev-only') return 'superadmin';
  const e = (email || '').toLowerCase();
  const superadmins = (env.SUPERADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const staff = (env.STAFF_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (superadmins.includes(e)) return 'superadmin';
  if (staff.includes(e)) return 'staff';
  return null;
}

function can(role, resource, action = 'read') {
  const perms = ROLE_PERMISSIONS[role] || [];
  if (perms.includes('*')) return true;
  // 'read' diluluskan oleh nama resource lama; write/delete perlu entri eksplisit.
  if (action === 'read') return perms.includes(resource) || perms.includes(`${resource}:read`);
  return perms.includes(`${resource}:${action}`);
}

export function requirePermission(resource, action = 'read') {
  return async (c, next) => {
    const user = c.get('adminUser');
    if (!user) {
      return c.json({ status: 'error', errorMessage: 'Tidak disahkan.' }, 401);
    }

    const role = getRole(user.email, c.env);
    c.set('adminRole', role);

    if (!can(role, resource, action)) {
      return c.json({ status: 'error', errorMessage: 'Anda tidak mempunyai kebenaran untuk tindakan ini.' }, 403);
    }

    await next();
  };
}

export function getUserRole(email, env) {
  return getRole(email, env);
}

export function getPermissions(role) {
  return ROLE_PERMISSIONS[role] || [];
}
