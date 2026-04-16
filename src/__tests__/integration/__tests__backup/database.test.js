"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DatabaseService } from '../../services/database';
import { monitoring } from '../../services/monitoring';

vi.mock('../../services/monitoring');

describe('Database Service Integration', () => {
    let dbService;
    const testCollection = 'test_collection';
    const testDocument = {
        id: 'test-1',
        name: 'Test Document',
        data: { key: 'value' }
    };

    beforeEach(async () => {
        vi.clearAllMocks();
        dbService = new DatabaseService();
        await dbService.connect();
    });

    afterEach(async () => {
        await dbService.dropCollection(testCollection);
        await dbService.disconnect();
    });

    it('connects to database successfully', async () => {
        expect(dbService.isConnected()).toBe(true);
        expect(monitoring.logEvent).toHaveBeenCalledWith('database_connected', expect.any(Object));
    });

    it('inserts documents', async () => {
        const result = await dbService.insert(testCollection, testDocument);

        expect(result.insertedId).toBeDefined();
        expect(monitoring.logEvent).toHaveBeenCalledWith('document_inserted', expect.any(Object));
    });

    it('finds documents by query', async () => {
        await dbService.insert(testCollection, testDocument);
        const documents = await dbService.find(testCollection, { name: 'Test Document' });

        expect(documents).toHaveLength(1);
        expect(documents[0]).toEqual(expect.objectContaining(testDocument));
    });

    it('updates documents', async () => {
        await dbService.insert(testCollection, testDocument);
        const updateResult = await dbService.update(
            testCollection,
            { id: 'test-1' },
            { $set: { 'data.key': 'updated' } }
        );

        expect(updateResult.modifiedCount).toBe(1);
        const updated = await dbService.findOne(testCollection, { id: 'test-1' });
        expect(updated.data.key).toBe('updated');
    });

    it('deletes documents', async () => {
        await dbService.insert(testCollection, testDocument);
        const deleteResult = await dbService.delete(testCollection, { id: 'test-1' });

        expect(deleteResult.deletedCount).toBe(1);
        const remaining = await dbService.find(testCollection, { id: 'test-1' });
        expect(remaining).toHaveLength(0);
    });

    it('handles bulk operations', async () => {
        const documents = Array(5).fill(null).map((_, i) => ({
            id: `test-${i}`,
            name: `Test ${i}`,
            data: { index: i }
        }));

        const insertResult = await dbService.bulkInsert(testCollection, documents);
        expect(insertResult.insertedCount).toBe(5);

        const updateResult = await dbService.bulkUpdate(
            testCollection,
            documents.map(doc => ({
                filter: { id: doc.id },
                update: { $set: { updated: true } }
            }))
        );
        expect(updateResult.modifiedCount).toBe(5);
    });

    it('supports transactions', async () => {
        const session = await dbService.startSession();

        try {
            await session.startTransaction();
            await dbService.insert(testCollection, testDocument, { session });
            await dbService.update(
                testCollection,
                { id: 'test-1' },
                { $set: { transactional: true } },
                { session }
            );
            await session.commitTransaction();
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            await session.endSession();
        }

        const result = await dbService.findOne(testCollection, { id: 'test-1' });
        expect(result.transactional).toBe(true);
    });

    it('handles connection errors', async () => {
        await dbService.disconnect();
        dbService = new DatabaseService({ url: 'invalid-url' });

        await expect(dbService.connect())
            .rejects.toThrow();
        expect(monitoring.logEvent).toHaveBeenCalledWith('database_error', expect.any(Object));
    });

    it('supports indexing', async () => {
        await dbService.createIndex(testCollection, { name: 1 });
        const indexes = await dbService.listIndexes(testCollection);

        expect(indexes).toContainEqual(expect.objectContaining({
            key: { name: 1 }
        }));
    });

    it('performs aggregations', async () => {
        const documents = [
            { group: 'A', value: 1 },
            { group: 'A', value: 2 },
            { group: 'B', value: 3 }
        ];

        await dbService.bulkInsert(testCollection, documents);

        const pipeline = [
            { $group: { _id: '$group', total: { $sum: '$value' } } }
        ];

        const results = await dbService.aggregate(testCollection, pipeline);
        expect(results).toEqual(expect.arrayContaining([
            { _id: 'A', total: 3 },
            { _id: 'B', total: 3 }
        ]));
    });

    it('handles concurrent operations', async () => {
        const operations = Array(10).fill(null).map((_, i) => 
            dbService.insert(testCollection, {
                id: `concurrent-${i}`,
                timestamp: new Date()
            })
        );

        await Promise.all(operations);
        const documents = await dbService.find(testCollection, {
            id: { $regex: /^concurrent-/ }
        });

        expect(documents).toHaveLength(10);
    });
}); 