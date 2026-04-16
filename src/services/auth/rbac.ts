import { Redis } from 'ioredis';

interface Permission {
  resource: string;
  action: string;
}

interface Role {
  name: string;
  permissions: Permission[];
  inherits?: string[];
}

export class RBACService {
  private static instance: RBACService;
  private redis: Redis;
  private roles: Map<string, Role>;

  private constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
    this.roles = new Map();
    this.initializeRoles();
  }

  public static getInstance(): RBACService {
    if (!RBACService.instance) {
      RBACService.instance = new RBACService();
    }
    return RBACService.instance;
  }

  private initializeRoles() {
    // Define base roles
    this.addRole('user', {
      name: 'user',
      permissions: [
        { resource: 'analysis', action: 'read' },
        { resource: 'analysis', action: 'create' },
        { resource: 'profile', action: 'read' },
        { resource: 'profile', action: 'update' },
      ],
    });

    this.addRole('premium', {
      name: 'premium',
      permissions: [
        { resource: 'analysis', action: 'advanced' },
        { resource: 'export', action: 'create' },
      ],
      inherits: ['user'],
    });

    this.addRole('admin', {
      name: 'admin',
      permissions: [
        { resource: '*', action: '*' },
      ],
    });

    this.addRole('moderator', {
      name: 'moderator',
      permissions: [
        { resource: 'users', action: 'read' },
        { resource: 'analysis', action: 'delete' },
        { resource: 'reports', action: 'manage' },
      ],
      inherits: ['user'],
    });
  }

  private addRole(name: string, role: Role) {
    this.roles.set(name, role);
  }

  async getUserRoles(userId: string): Promise<string[]> {
    const roles = await this.redis.smembers(`user:${userId}:roles`);
    return roles.length ? roles : ['user']; // Default to 'user' role
  }

  async addUserRole(userId: string, role: string): Promise<void> {
    if (!this.roles.has(role)) {
      throw new Error(`Role ${role} does not exist`);
    }
    await this.redis.sadd(`user:${userId}:roles`, role);
  }

  async removeUserRole(userId: string, role: string): Promise<void> {
    await this.redis.srem(`user:${userId}:roles`, role);
  }

  async can(userId: string, resource: string, action: string): Promise<boolean> {
    const userRoles = await this.getUserRoles(userId);
    
    for (const roleName of userRoles) {
      const role = this.roles.get(roleName);
      if (!role) {continue;}

      // Check direct permissions
      if (this.checkPermission(role, resource, action)) {
        return true;
      }

      // Check inherited permissions
      if (role.inherits) {
        for (const inheritedRole of role.inherits) {
          const parentRole = this.roles.get(inheritedRole);
          if (parentRole && this.checkPermission(parentRole, resource, action)) {
            return true;
          }
        }
      }
    }

    return false;
  }

  private checkPermission(role: Role, resource: string, action: string): boolean {
    return role.permissions.some(
      (permission) =>
        (permission.resource === '*' || permission.resource === resource) &&
        (permission.action === '*' || permission.action === action)
    );
  }

  async getRolePermissions(role: string): Promise<Permission[]> {
    const roleData = this.roles.get(role);
    if (!roleData) {
      throw new Error(`Role ${role} does not exist`);
    }

    const permissions = [...roleData.permissions];

    // Include inherited permissions
    if (roleData.inherits) {
      for (const inheritedRole of roleData.inherits) {
        const parentRole = this.roles.get(inheritedRole);
        if (parentRole) {
          permissions.push(...parentRole.permissions);
        }
      }
    }

    return permissions;
  }

  async getUserPermissions(userId: string): Promise<Permission[]> {
    const roles = await this.getUserRoles(userId);
    const permissions: Permission[] = [];

    for (const role of roles) {
      const rolePermissions = await this.getRolePermissions(role);
      permissions.push(...rolePermissions);
    }

    // Remove duplicates
    return Array.from(
      new Map(
        permissions.map(p => [
          `${p.resource}:${p.action}`,
          p,
        ])
      ).values()
    );
  }
}

export const rbacService = RBACService.getInstance(); 