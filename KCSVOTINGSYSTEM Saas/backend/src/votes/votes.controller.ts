import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { VotesService } from './votes.service';
import { Vote, VoteStatus } from '../database/entities/vote.entity';

@Controller('votes')
export class VotesController {
  constructor(private readonly votesService: VotesService) {}

  @Get()
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.votesService.findAll(page, limit);
  }

  @Get('event/:eventId')
  async findByEvent(@Param('eventId') eventId: string) {
    return this.votesService.findByEvent(eventId);
  }

  @Get('candidate/:candidateId')
  async findByCandidate(@Param('candidateId') candidateId: string) {
    return this.votesService.findByCandidate(candidateId);
  }

  @Get('event/:eventId/counts')
  async getVoteCounts(@Param('eventId') eventId: string) {
    return this.votesService.getVoteCounts(eventId);
  }

  @Get('event/:eventId/stats')
  async getVoteStats(@Param('eventId') eventId: string) {
    return this.votesService.getVoteStats(eventId);
  }

  @Post()
  async create(@Body() createVoteDto: Partial<Vote>) {
    return this.votesService.create(createVoteDto);
  }

  @Put(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: VoteStatus) {
    return this.votesService.updateStatus(id, status);
  }
}
