import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getApiInfo() {
    return {
      message: 'KCS Voting System API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        users: '/api/users',
        institutions: '/api/institutions',
        events: '/api/events',
        votes: '/api/votes',
        payments: '/api/payments',
        dashboard: '/api/dashboard',
        otp: '/api/otp',
        health: '/api/health'
      },
      documentation: 'Visit /api/docs for API documentation'
    };
  }

  @Get('health')
  getHealth() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    };
  }
}
