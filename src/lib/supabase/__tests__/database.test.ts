// Database tests for Gallery 2.0
// These tests verify the database schema and operations

import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import type { Database } from '../../types/database';

// Mock environment variables
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';

// Import after setting env vars
import { DatabaseService, createTypedSupabaseClient, getDatabase } from '../database';

// Mock Supabase client for testing
const createMockChain = () => ({
    select: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    limit: jest.fn().mockReturnThis(),
});

const mockSupabaseClient = {
    from: jest.fn(() => ({
        ...createMockChain(),
        insert: jest.fn(() => ({
            ...createMockChain(),
        })),
        update: jest.fn(() => ({
            ...createMockChain(),
        })),
        delete: jest.fn(() => ({
            ...createMockChain(),
        })),
    })),
    rpc: jest.fn().mockResolvedValue({ data: true, error: null }),
};

describe('Database Schema and Types', () => {
    let db: DatabaseService;

    beforeAll(() => {
        // Create database service with mocked client
        db = new DatabaseService(mockSupabaseClient as any);
    });

    describe('Author Operations', () => {
        it('should have correct author type structure', () => {
            const mockAuthor: Database['public']['Tables']['authors']['Insert'] = {
                name: 'Test Author',
                bio: 'Test bio',
                location: { country: 'US', state: 'CA' },
                social: { x: '@test', instagram: '@test' },
                badges: ['verified'],
                services: ['architecture', 'interior'],
                contact_enabled: true,
            };

            expect(mockAuthor.name).toBe('Test Author');
            expect(mockAuthor.location?.country).toBe('US');
            expect(mockAuthor.social?.x).toBe('@test');
            expect(mockAuthor.badges).toContain('verified');
        });

        it('should call correct methods for author operations', async () => {
            await db.getAuthors();
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('authors');

            await db.getAuthorById('test-id');
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('authors');

            const newAuthor: Database['public']['Tables']['authors']['Insert'] = {
                name: 'New Author',
            };
            await db.createAuthor(newAuthor);
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('authors');
        });
    });

    describe('Collection Operations', () => {
        it('should have correct collection type structure', () => {
            const mockCollection: Database['public']['Tables']['collections']['Insert'] = {
                author_id: 'author-123',
                name: 'Test Collection',
                description: 'Test description',
                work_ids: ['work-1', 'work-2'],
                is_pinned: true,
                sort_order: 1,
            };

            expect(mockCollection.author_id).toBe('author-123');
            expect(mockCollection.work_ids).toHaveLength(2);
            expect(mockCollection.is_pinned).toBe(true);
        });

        it('should call correct methods for collection operations', async () => {
            await db.getCollectionsByAuthor('author-123');
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('collections');

            const newCollection: Database['public']['Tables']['collections']['Insert'] = {
                author_id: 'author-123',
                name: 'New Collection',
            };
            await db.createCollection(newCollection);
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('collections');
        });
    });

    describe('Lead Operations', () => {
        it('should have correct lead type structure', () => {
            const mockLead: Database['public']['Tables']['leads']['Insert'] = {
                type: 'directed',
                source_page: 'work',
                work_id: 'work-123',
                author_id: 'author-123',
                form_data: {
                    name: 'John Doe',
                    email: 'john@example.com',
                    company: 'Test Company',
                    country: 'US',
                    state: 'CA',
                    category: 'architecture',
                    budgetRange: '10k-50k',
                    message: 'Interested in your work',
                },
                status: 'submitted',
            };

            expect(mockLead.type).toBe('directed');
            expect(mockLead.form_data.name).toBe('John Doe');
            expect(mockLead.form_data.email).toBe('john@example.com');
            expect(mockLead.status).toBe('submitted');
        });

        it('should call correct methods for lead operations', async () => {
            await db.getLeads();
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('leads');

            await db.getLeadById('lead-123');
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('leads');

            const newLead: Database['public']['Tables']['leads']['Insert'] = {
                type: 'global',
                source_page: 'global_fab',
                form_data: {
                    name: 'Test User',
                    email: 'test@example.com',
                    message: 'Test message',
                },
            };
            await db.createLead(newLead);
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('leads');
        });

        it('should handle lead filtering correctly', async () => {
            await db.getLeads({
                status: 'submitted',
                type: 'directed',
                authorId: 'author-123',
            });
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('leads');
        });
    });

    describe('Admin Operations', () => {
        it('should have correct admin user type structure', () => {
            const mockAdmin: Database['public']['Tables']['admin_users']['Insert'] = {
                user_id: 'user-123',
                name: 'Admin User',
                role: 'admin',
                wechat_webhook_url: 'https://qyapi.weixin.qq.com/webhook',
                permissions: {
                    works: true,
                    authors: true,
                    leads: true,
                },
            };

            expect(mockAdmin.user_id).toBe('user-123');
            expect(mockAdmin.permissions?.works).toBe(true);
            expect(mockAdmin.wechat_webhook_url).toContain('webhook');
        });

        it('should call correct methods for admin operations', async () => {
            await db.getAdminUsers();
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('admin_users');

            await db.isUserAdmin('user-123');
            expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('is_admin', { user_uuid: 'user-123' });

            await db.hasPermission('user-123', 'leads');
            expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('has_permission', {
                user_uuid: 'user-123',
                permission_key: 'leads'
            });
        });
    });

    describe('Database Health Check', () => {
        it('should perform health check', async () => {
            await db.healthCheck();
            expect(mockSupabaseClient.from).toHaveBeenCalledWith('authors');
        });
    });
});

describe('Database Client Creation', () => {
    it('should create client with environment variables', () => {
        // This test verifies that the client can be created when env vars are present
        expect(() => {
            createTypedSupabaseClient();
        }).not.toThrow();
    });
});

describe('Type Safety', () => {
    it('should enforce correct enum values', () => {
        // These should compile without errors
        const validLeadType: Database['public']['Enums']['lead_type'] = 'directed';
        const validSourcePage: Database['public']['Enums']['lead_source_page'] = 'work';
        const validStatus: Database['public']['Enums']['lead_status'] = 'submitted';

        expect(validLeadType).toBe('directed');
        expect(validSourcePage).toBe('work');
        expect(validStatus).toBe('submitted');
    });

    it('should enforce required fields in inserts', () => {
        // Author insert requires name
        const validAuthorInsert: Database['public']['Tables']['authors']['Insert'] = {
            name: 'Required Name',
        };

        // Collection insert requires author_id and name
        const validCollectionInsert: Database['public']['Tables']['collections']['Insert'] = {
            author_id: 'author-123',
            name: 'Required Name',
        };

        // Lead insert requires type, source_page, and form_data
        const validLeadInsert: Database['public']['Tables']['leads']['Insert'] = {
            type: 'global',
            source_page: 'global_fab',
            form_data: {
                name: 'Required Name',
                email: 'required@email.com',
                message: 'Required message',
            },
        };

        expect(validAuthorInsert.name).toBeDefined();
        expect(validCollectionInsert.author_id).toBeDefined();
        expect(validLeadInsert.form_data.email).toBeDefined();
    });
});