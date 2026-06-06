import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ChannelService } from './channel.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('channels')
@UseGuards(JwtAuthGuard) // Guard it so only logged-in users can pull text history
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  @Get(':id/messages') // HTTP GET /channels/SOME-UUID/messages
  getMessages(@Param('id') id: string) {
    return this.channelService.getMessages(id);
  }
}
