// src/swagger.ts
import swaggerUi from 'swagger-ui-express';

export const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'Finflow API',
        version: '1.0.0',
        description: 'API documentation for Finflow Backend',
    },
    servers: [
        {
            url: '/api/v1',
            description: 'API v1',
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
            },
        },
    },
    security: [
        {
            bearerAuth: [],
        },
    ],
    paths: {
        // ─── HEALTH ─────────────────────────────────────────────────────────
        '/health': {
            get: {
                tags: ['System'],
                summary: 'Health check',
                security: [], // публичный роут
                responses: {
                    200: { description: 'OK' },
                },
            },
        },

        // ─── USERS ──────────────────────────────────────────────────────────
        '/users/register': {
            post: {
                tags: ['Users (Public)'],
                summary: 'Register a new user',
                security: [],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password', 'firstName', 'lastName'],
                                properties: {
                                    email: { type: 'string', format: 'email' },
                                    password: { type: 'string', minLength: 6 },
                                    firstName: { type: 'string' },
                                    lastName: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: { 201: { description: 'User created' } },
            },
        },
        '/users/login': {
            post: {
                tags: ['Users (Public)'],
                summary: 'Login',
                security: [],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', format: 'email' },
                                    password: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Successful login' } },
            },
        },
        '/users/refresh-token': {
            post: {
                tags: ['Users (Public)'],
                summary: 'Refresh access token',
                security: [],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['refreshToken'],
                                properties: { refreshToken: { type: 'string' } },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Token refreshed' } },
            },
        },
        '/users/logout': {
            post: {
                tags: ['Users (Auth)'],
                summary: 'Logout user',
                responses: { 200: { description: 'Logged out successfully' } },
            },
        },
        '/users/me': {
            get: {
                tags: ['Users (Auth)'],
                summary: 'Get user profile',
                responses: { 200: { description: 'User profile data' } },
            },
            put: {
                tags: ['Users (Auth)'],
                summary: 'Update user profile',
                requestBody: {
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    firstName: { type: 'string' },
                                    lastName: { type: 'string' },
                                    phone: { type: 'string' },
                                    address: { type: 'string' },
                                    avatarUrl: { type: 'string' },
                                    dateOfBirth: { type: 'string', format: 'date' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Profile updated' } },
            },
        },
        '/users/me/password': {
            put: {
                tags: ['Users (Auth)'],
                summary: 'Change password',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['currentPassword', 'newPassword'],
                                properties: {
                                    currentPassword: { type: 'string' },
                                    newPassword: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Password changed' } },
            },
        },
        '/users/me/pin': {
            put: {
                tags: ['Users (Auth)'],
                summary: 'Set PIN',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['pin'],
                                properties: { pin: { type: 'string', example: '1234' } },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'PIN set' } },
            },
        },
        '/users/deposit': {
            post: {
                tags: ['Users (Financial)'],
                summary: 'Deposit funds',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['amount'],
                                properties: { amount: { type: 'number' }, note: { type: 'string' } },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Funds deposited' } },
            },
        },
        '/users/withdraw': {
            post: {
                tags: ['Users (Financial)'],
                summary: 'Withdraw funds',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['amount'],
                                properties: { amount: { type: 'number' }, note: { type: 'string' } },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Funds withdrawn' } },
            },
        },
        '/users/dashboard': {
            get: {
                tags: ['Users (Analytics)'],
                summary: 'Get user dashboard stats',
                responses: { 200: { description: 'Dashboard analytics' } },
            },
        },

        // ─── TRANSACTIONS ───────────────────────────────────────────────────
        '/transactions/transfer': {
            post: {
                tags: ['Transactions'],
                summary: 'Transfer funds to another user',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['receiverId', 'amount'],
                                properties: {
                                    receiverId: { type: 'string', format: 'uuid' },
                                    amount: { type: 'number' },
                                    note: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Transfer successful' } },
            },
        },
        '/transactions/history': {
            get: {
                tags: ['Transactions'],
                summary: 'Get transaction history',
                parameters: [
                    { name: 'page', in: 'query', schema: { type: 'integer' } },
                    { name: 'limit', in: 'query', schema: { type: 'integer' } },
                    { name: 'type', in: 'query', schema: { type: 'string' } },
                    { name: 'status', in: 'query', schema: { type: 'string' } },
                ],
                responses: { 200: { description: 'Transaction history' } },
            },
        },
        '/transactions/stats': {
            get: {
                tags: ['Transactions'],
                summary: 'Get transaction stats',
                responses: { 200: { description: 'Stats retrieved' } },
            },
        },
        '/transactions/{id}': {
            get: {
                tags: ['Transactions'],
                summary: 'Get transaction by ID',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
                ],
                responses: { 200: { description: 'Transaction details' } },
            },
        },

        // ─── CARDS ──────────────────────────────────────────────────────────
        '/cards/issue': {
            post: {
                tags: ['Cards'],
                summary: 'Issue a new virtual card',
                responses: { 201: { description: 'Card issued' } },
            },
        },
        '/cards': {
            get: {
                tags: ['Cards'],
                summary: 'Get user cards',
                responses: { 200: { description: 'List of cards' } },
            },
        },
        '/cards/{id}/block': {
            patch: {
                tags: ['Cards'],
                summary: 'Block a card',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
                ],
                responses: { 200: { description: 'Card blocked' } },
            },
        },

        // ─── BENEFICIARIES ──────────────────────────────────────────────────
        '/beneficiaries': {
            get: {
                tags: ['Beneficiaries'],
                summary: 'Get list of beneficiaries',
                responses: { 200: { description: 'List of beneficiaries' } },
            },
            post: {
                tags: ['Beneficiaries'],
                summary: 'Add a new beneficiary',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name'],
                                properties: {
                                    name: { type: 'string' },
                                    beneficiaryUserId: { type: 'string', format: 'uuid' },
                                    email: { type: 'string' },
                                    phone: { type: 'string' },
                                    cardNumber: { type: 'string' },
                                    alias: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: { 201: { description: 'Beneficiary added' } },
            },
        },
        '/beneficiaries/{id}': {
            delete: {
                tags: ['Beneficiaries'],
                summary: 'Remove a beneficiary',
                parameters: [
                    { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
                ],
                responses: { 200: { description: 'Beneficiary removed' } },
            },
        },

        // ─── SERVICES ───────────────────────────────────────────────────────
        '/services': {
            get: {
                tags: ['Services'],
                summary: 'Get active services',
                security: [], // Публичный роут
                parameters: [
                    { name: 'category', in: 'query', schema: { type: 'string' } },
                ],
                responses: { 200: { description: 'List of services' } },
            },
        },
        '/services/pay': {
            post: {
                tags: ['Services'],
                summary: 'Pay for a service',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['serviceId', 'amount'],
                                properties: {
                                    serviceId: { type: 'string', format: 'uuid' },
                                    amount: { type: 'number' },
                                    accountNumber: { type: 'string' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Service paid successfully' } },
            },
        },
    },
};

export { swaggerUi };