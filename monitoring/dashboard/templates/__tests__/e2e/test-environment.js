"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestEnvironment = void 0;
const system_1 = require("../../system");
const store_1 = require("../../store");
const store_2 = require("../../access/store");
const store_3 = require("../../versioning/store");
const store_4 = require("../../instances/store");
class TestEnvironment {
    constructor(stores) {
        this.stores = stores;
    }
    static async create() {
        const stores = {
            template: new store_1.InMemoryTemplateStore(),
            access: new store_2.InMemoryAccessControlStore(),
            version: new store_3.InMemoryVersionStore(),
            instance: new store_4.InMemoryInstanceStore()
        };
        // Initialize test data
        await TestEnvironment.initializeTestData(stores);
        return new TestEnvironment(stores);
    }
    async createTemplateSystem() {
        return new system_1.TemplateSystem({
            templateStore: this.stores.template,
            accessStore: this.stores.access,
            versionStore: this.stores.version,
            instanceStore: this.stores.instance,
            userService: this.createMockUserService(),
            notificationService: this.createMockNotificationService(),
            auditService: this.createMockAuditService()
        });
    }
    async cleanup() {
        // Clean up test data
        this.stores.template.clear();
        this.stores.access.clear();
        this.stores.version.clear();
        this.stores.instance.clear();
    }
    static async initializeTestData(stores) {
        // Add test users
        await stores.access.saveUser({
            id: 'test-admin',
            roles: ['admin']
        });
        await stores.access.saveUser({
            id: 'test-user',
            roles: ['monitoring-team']
        });
        // Add test roles
        await stores.access.saveRole({
            id: 'monitoring-team',
            permissions: ['view', 'create_instance']
        });
    }
    createMockUserService() {
        return {
            getCurrentUser: () => Promise.resolve({ id: 'test-user', roles: ['monitoring-team'] }),
            getUserById: (id) => Promise.resolve({ id, roles: ['monitoring-team'] }),
            validateUser: () => Promise.resolve(true)
        };
    }
    createMockNotificationService() {
        return {
            sendNotification: () => Promise.resolve(),
            notifyUser: () => Promise.resolve(),
            notifyGroup: () => Promise.resolve()
        };
    }
    createMockAuditService() {
        return {
            logAction: () => Promise.resolve(),
            logAccess: () => Promise.resolve(),
            getAuditLog: () => Promise.resolve([])
        };
    }
}
exports.TestEnvironment = TestEnvironment;
