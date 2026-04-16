// src/swagger.ts
import swaggerUi from 'swagger-ui-express';

export const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'FinFlow API',
    version: '2.0.0',
    description: 'Production-ready Banking & Investment Platform API',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    // ═══════════════════════════════════════════════════════════════════════════
    // SYSTEM
    // ═══════════════════════════════════════════════════════════════════════════
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        security: [],
        responses: { 200: { description: 'OK' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // USERS (Public)
    // ═══════════════════════════════════════════════════════════════════════════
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

    // ═══════════════════════════════════════════════════════════════════════════
    // USERS (Auth)
    // ═══════════════════════════════════════════════════════════════════════════
    '/users/logout': {
      post: {
        tags: ['Users (Auth)'],
        summary: 'Logout user',
        responses: { 200: { description: 'Logged out' } },
      },
    },
    '/users/me': {
      get: {
        tags: ['Users (Auth)'],
        summary: 'Get user profile',
        responses: { 200: { description: 'User profile' } },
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

    // ═══════════════════════════════════════════════════════════════════════════
    // USERS (Financial)
    // ═══════════════════════════════════════════════════════════════════════════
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
                properties: {
                  amount: { type: 'number' },
                  note: { type: 'string' },
                },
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
                properties: {
                  amount: { type: 'number' },
                  note: { type: 'string' },
                },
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

    // ═══════════════════════════════════════════════════════════════════════════
    // TRANSACTIONS
    // ═══════════════════════════════════════════════════════════════════════════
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
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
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
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Transaction details' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // CARDS
    // ═══════════════════════════════════════════════════════════════════════════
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
    '/cards/{id}': {
      get: {
        tags: ['Cards'],
        summary: 'Get card details',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Card details' } },
      },
      delete: {
        tags: ['Cards'],
        summary: 'Delete a card',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Card deleted' } },
      },
    },
    '/cards/{id}/block': {
      patch: {
        tags: ['Cards'],
        summary: 'Block a card',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Card blocked' } },
      },
    },
    '/cards/{id}/unblock': {
      patch: {
        tags: ['Cards'],
        summary: 'Unblock a card',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Card unblocked' } },
      },
    },
    '/cards/{id}/default': {
      patch: {
        tags: ['Cards'],
        summary: 'Set card as default',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Default card set' } },
      },
    },
    '/cards/{id}/limit': {
      put: {
        tags: ['Cards'],
        summary: 'Update card limits',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['dailyLimit', 'monthlyLimit'],
                properties: {
                  dailyLimit: { type: 'number' },
                  monthlyLimit: { type: 'number' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Limits updated' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // BENEFICIARIES
    // ═══════════════════════════════════════════════════════════════════════════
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
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Beneficiary removed' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // SERVICES
    // ═══════════════════════════════════════════════════════════════════════════
    '/services': {
      get: {
        tags: ['Services'],
        summary: 'Get active services',
        security: [],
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

    // ═══════════════════════════════════════════════════════════════════════════
    // INVESTMENTS — Stocks & ETF
    // ═══════════════════════════════════════════════════════════════════════════
    '/investments/stocks/market': {
      get: {
        tags: ['Investments (Stocks)'],
        summary: 'Get stock/ETF market data',
        security: [],
        parameters: [
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Search by symbol or name',
          },
        ],
        responses: { 200: { description: 'Market data' } },
      },
    },
    '/investments/stocks/buy': {
      post: {
        tags: ['Investments (Stocks)'],
        summary: 'Buy stock/ETF',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['symbol', 'quantity'],
                properties: {
                  symbol: { type: 'string', example: 'AAPL' },
                  quantity: { type: 'number', example: 5 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Trade executed' } },
      },
    },
    '/investments/stocks/sell': {
      post: {
        tags: ['Investments (Stocks)'],
        summary: 'Sell stock/ETF',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['symbol', 'quantity'],
                properties: {
                  symbol: { type: 'string', example: 'AAPL' },
                  quantity: { type: 'number', example: 5 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Trade executed' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // INVESTMENTS — Crypto
    // ═══════════════════════════════════════════════════════════════════════════
    '/investments/crypto/market': {
      get: {
        tags: ['Investments (Crypto)'],
        summary: 'Get crypto market data',
        security: [],
        parameters: [
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
            description: 'Search by symbol or name',
          },
        ],
        responses: { 200: { description: 'Crypto market data' } },
      },
    },
    '/investments/crypto/buy': {
      post: {
        tags: ['Investments (Crypto)'],
        summary: 'Buy cryptocurrency',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['symbol', 'quantity'],
                properties: {
                  symbol: { type: 'string', example: 'BTC' },
                  quantity: { type: 'number', example: 0.01 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Crypto trade executed' } },
      },
    },
    '/investments/crypto/sell': {
      post: {
        tags: ['Investments (Crypto)'],
        summary: 'Sell cryptocurrency',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['symbol', 'quantity'],
                properties: {
                  symbol: { type: 'string', example: 'BTC' },
                  quantity: { type: 'number', example: 0.01 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Crypto trade executed' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // INVESTMENTS — Portfolio & Trades
    // ═══════════════════════════════════════════════════════════════════════════
    '/investments/portfolio': {
      get: {
        tags: ['Investments (Portfolio)'],
        summary: 'Get investment portfolio',
        parameters: [
          {
            name: 'type',
            in: 'query',
            schema: { type: 'string', enum: ['stock', 'etf', 'crypto'] },
            description: 'Filter by asset type',
          },
        ],
        responses: { 200: { description: 'Portfolio with P&L' } },
      },
    },
    '/investments/trades': {
      get: {
        tags: ['Investments (Portfolio)'],
        summary: 'Get trade history',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'assetType', in: 'query', schema: { type: 'string' } },
          { name: 'symbol', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Trade history' } },
      },
    },
    '/investments/price/{type}/{symbol}': {
      get: {
        tags: ['Investments (Portfolio)'],
        summary: 'Get asset price',
        security: [],
        parameters: [
          {
            name: 'type',
            in: 'path',
            required: true,
            schema: { type: 'string', enum: ['stock', 'etf', 'crypto'] },
          },
          {
            name: 'symbol',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Asset price data' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // LOANS
    // ═══════════════════════════════════════════════════════════════════════════
    '/loans/request': {
      post: {
        tags: ['Loans'],
        summary: 'Request a new loan',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['amount', 'termMonths'],
                properties: {
                  amount: { type: 'number', example: 5000 },
                  termMonths: { type: 'integer', example: 12 },
                  purpose: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Loan created and disbursed' } },
      },
    },
    '/loans': {
      get: {
        tags: ['Loans'],
        summary: 'Get user loans',
        responses: { 200: { description: 'List of loans' } },
      },
    },
    '/loans/calculate': {
      get: {
        tags: ['Loans'],
        summary: 'Calculate loan preview',
        parameters: [
          {
            name: 'amount',
            in: 'query',
            required: true,
            schema: { type: 'number' },
          },
          {
            name: 'termMonths',
            in: 'query',
            required: true,
            schema: { type: 'integer' },
          },
        ],
        responses: { 200: { description: 'Loan calculation preview' } },
      },
    },
    '/loans/{id}': {
      get: {
        tags: ['Loans'],
        summary: 'Get loan details with repayments',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Loan details' } },
      },
    },
    '/loans/{id}/repay': {
      post: {
        tags: ['Loans'],
        summary: 'Make next loan repayment',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Repayment made' } },
      },
    },
    '/loans/{id}/schedule': {
      get: {
        tags: ['Loans'],
        summary: 'Get repayment schedule',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Repayment schedule' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // P2P DEBTS (IOU)
    // ═══════════════════════════════════════════════════════════════════════════
    '/debts/lend': {
      post: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Lend money to another user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['borrowerId', 'amount'],
                properties: {
                  borrowerId: { type: 'string', format: 'uuid' },
                  amount: { type: 'number', example: 500 },
                  termMonths: { type: 'integer', example: 3 },
                  interestRate: { type: 'number', example: 0 },
                  description: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Debt created, awaiting borrower confirmation' },
        },
      },
    },
    '/debts': {
      get: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Get all user debts (lent & borrowed)',
        responses: { 200: { description: 'List of debts' } },
      },
    },
    '/debts/pending': {
      get: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Get pending debts requiring confirmation',
        responses: { 200: { description: 'Pending debts' } },
      },
    },
    '/debts/{id}': {
      get: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Get debt details',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Debt details' } },
      },
    },
    '/debts/{id}/confirm': {
      post: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Confirm/accept a debt (borrower)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Debt confirmed' } },
      },
    },
    '/debts/{id}/reject': {
      post: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Reject a debt (borrower)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Debt rejected, funds returned' } },
      },
    },
    '/debts/{id}/repay': {
      post: {
        tags: ['Debts (P2P Lending)'],
        summary: 'Repay a debt (borrower)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['amount'],
                properties: { amount: { type: 'number' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Debt repayment made' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // CONTACTS
    // ═══════════════════════════════════════════════════════════════════════════
    '/contacts': {
      post: {
        tags: ['Contacts'],
        summary: 'Add a contact by email or userId',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['identifier'],
                properties: {
                  identifier: {
                    type: 'string',
                    description: 'Email or userId',
                  },
                  nickname: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Contact added' } },
      },
      get: {
        tags: ['Contacts'],
        summary: 'Get user contacts',
        responses: { 200: { description: 'List of contacts' } },
      },
    },
    '/contacts/activity': {
      get: {
        tags: ['Contacts'],
        summary: 'Get contacts activity feed',
        responses: { 200: { description: 'Activity feed' } },
      },
    },
    '/contacts/{id}/favorite': {
      patch: {
        tags: ['Contacts'],
        summary: 'Toggle contact favorite',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Favorite toggled' } },
      },
    },
    '/contacts/{id}': {
      delete: {
        tags: ['Contacts'],
        summary: 'Remove a contact',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Contact removed' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // SAVINGS GOALS
    // ═══════════════════════════════════════════════════════════════════════════
    '/savings': {
      post: {
        tags: ['Savings Goals'],
        summary: 'Create a savings goal',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'targetAmount'],
                properties: {
                  name: { type: 'string', example: 'Vacation Fund' },
                  targetAmount: { type: 'number', example: 5000 },
                  currency: {
                    type: 'string',
                    enum: ['USD', 'EUR', 'RUB', 'UZS'],
                  },
                  targetDate: { type: 'string', format: 'date' },
                  icon: { type: 'string' },
                  color: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Goal created' } },
      },
      get: {
        tags: ['Savings Goals'],
        summary: 'Get all savings goals',
        responses: { 200: { description: 'List of goals with progress' } },
      },
    },
    '/savings/{id}/deposit': {
      post: {
        tags: ['Savings Goals'],
        summary: 'Deposit to savings goal',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['amount'],
                properties: { amount: { type: 'number' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Deposit made' } },
      },
    },
    '/savings/{id}/withdraw': {
      post: {
        tags: ['Savings Goals'],
        summary: 'Withdraw from savings goal',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['amount'],
                properties: { amount: { type: 'number' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Withdrawal made' } },
      },
    },
    '/savings/{id}': {
      delete: {
        tags: ['Savings Goals'],
        summary: 'Delete savings goal (returns funds)',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Goal deleted' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // RECURRING PAYMENTS
    // ═══════════════════════════════════════════════════════════════════════════
    '/recurring': {
      post: {
        tags: ['Recurring Payments'],
        summary: 'Create a recurring payment',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'amount', 'frequency'],
                properties: {
                  name: { type: 'string' },
                  amount: { type: 'number' },
                  frequency: {
                    type: 'string',
                    enum: ['daily', 'weekly', 'monthly', 'yearly'],
                  },
                  recipientId: { type: 'string', format: 'uuid' },
                  serviceId: { type: 'string', format: 'uuid' },
                  accountNumber: { type: 'string' },
                  nextExecutionDate: { type: 'string', format: 'date-time' },
                  maxExecutions: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Recurring payment created' } },
      },
      get: {
        tags: ['Recurring Payments'],
        summary: 'Get user recurring payments',
        responses: { 200: { description: 'List of recurring payments' } },
      },
    },
    '/recurring/{id}/pause': {
      patch: {
        tags: ['Recurring Payments'],
        summary: 'Pause recurring payment',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Payment paused' } },
      },
    },
    '/recurring/{id}/resume': {
      patch: {
        tags: ['Recurring Payments'],
        summary: 'Resume recurring payment',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Payment resumed' } },
      },
    },
    '/recurring/{id}/cancel': {
      patch: {
        tags: ['Recurring Payments'],
        summary: 'Cancel recurring payment',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Payment cancelled' } },
      },
    },
    '/recurring/{id}': {
      delete: {
        tags: ['Recurring Payments'],
        summary: 'Delete recurring payment',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Payment deleted' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // NOTIFICATIONS
    // ═══════════════════════════════════════════════════════════════════════════
    '/notifications': {
      get: {
        tags: ['Notifications'],
        summary: 'Get user notifications',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          {
            name: 'isRead',
            in: 'query',
            schema: { type: 'string', enum: ['true', 'false'] },
          },
        ],
        responses: { 200: { description: 'List of notifications' } },
      },
    },
    '/notifications/unread-count': {
      get: {
        tags: ['Notifications'],
        summary: 'Get unread notification count',
        responses: { 200: { description: 'Unread count' } },
      },
    },
    '/notifications/read-all': {
      patch: {
        tags: ['Notifications'],
        summary: 'Mark all notifications as read',
        responses: { 200: { description: 'All marked as read' } },
      },
    },
    '/notifications/{id}/read': {
      patch: {
        tags: ['Notifications'],
        summary: 'Mark notification as read',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Marked as read' } },
      },
    },
    '/notifications/{id}': {
      delete: {
        tags: ['Notifications'],
        summary: 'Delete a notification',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'Notification deleted' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // KYC
    // ═══════════════════════════════════════════════════════════════════════════
    '/kyc/submit': {
      post: {
        tags: ['KYC'],
        summary: 'Submit KYC verification',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['documentType', 'documentNumber', 'fullName'],
                properties: {
                  documentType: { type: 'string', example: 'passport' },
                  documentNumber: { type: 'string', example: 'AB1234567' },
                  fullName: { type: 'string' },
                  dateOfBirth: { type: 'string', format: 'date' },
                  nationality: { type: 'string' },
                  addressProof: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'KYC submitted' } },
      },
    },
    '/kyc/status': {
      get: {
        tags: ['KYC'],
        summary: 'Get KYC verification status',
        responses: { 200: { description: 'KYC status' } },
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // ADMIN
    // ═══════════════════════════════════════════════════════════════════════════
    '/admin/dashboard': {
      get: {
        tags: ['Admin'],
        summary: 'Get admin dashboard overview',
        responses: { 200: { description: 'Admin dashboard data' } },
      },
    },
    '/admin/users': {
      get: {
        tags: ['Admin'],
        summary: 'Get all users',
        responses: { 200: { description: 'List of all users' } },
      },
    },
    '/admin/users/{id}': {
      delete: {
        tags: ['Admin'],
        summary: 'Delete a user',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: { 200: { description: 'User deleted' } },
      },
    },
    '/admin/transactions': {
      get: {
        tags: ['Admin'],
        summary: 'Get all transactions',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'All transactions' } },
      },
    },
    '/admin/transactions/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get transaction statistics',
        parameters: [
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date' },
          },
        ],
        responses: { 200: { description: 'Transaction stats' } },
      },
    },
    '/admin/loans': {
      get: {
        tags: ['Admin'],
        summary: 'Get all loans',
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['pending', 'active', 'repaid', 'overdue', 'rejected'],
            },
          },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'All loans' } },
      },
    },
    '/admin/kyc': {
      get: {
        tags: ['Admin'],
        summary: 'Get all KYC submissions',
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['not_started', 'pending', 'verified', 'rejected'],
            },
          },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'All KYC records' } },
      },
    },
    '/admin/kyc/verify': {
      post: {
        tags: ['Admin'],
        summary: 'Approve or reject KYC',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['userId', 'approved'],
                properties: {
                  userId: { type: 'string', format: 'uuid' },
                  approved: { type: 'boolean' },
                  rejectionReason: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'KYC verified/rejected' } },
      },
    },
  },
};

export { swaggerUi };
