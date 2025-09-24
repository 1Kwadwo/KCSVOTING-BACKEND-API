import { Controller, Get, Param, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  async getSystemStats() {
    return this.dashboardService.getSystemStats();
  }

  @Get('institution/:institutionId/stats')
  async getInstitutionStats(@Param('institutionId') institutionId: string) {
    return this.dashboardService.getInstitutionStats(institutionId);
  }

  @Get('event/:eventId/stats')
  async getEventStats(@Param('eventId') eventId: string) {
    return this.dashboardService.getEventStats(eventId);
  }

  @Get('activity')
  async getRecentActivity(@Query('limit') limit: number = 10) {
    return this.dashboardService.getRecentActivity(limit);
  }
}
