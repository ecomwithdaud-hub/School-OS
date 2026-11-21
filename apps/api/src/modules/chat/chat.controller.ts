import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { SendMessageDto } from './dto/send-message.dto';
import {
  ModerateMessageDto,
  ReportMessageDto,
  MuteParticipantDto,
  UpdatePostModeDto,
} from './dto/chat-actions.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RbacGuard } from '../../common/guards/rbac.guard';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permission } from '@school-os/shared-types';
import { UserContext } from '@school-os/rbac';

@ApiTags('Chat & Messaging')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('rooms')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.CHAT_ROOM_CREATE)
  @ApiOperation({ summary: 'Create a new native chat channel or direct conversation' })
  @ApiResponse({ status: 201, description: 'Chat room created successfully' })
  async createRoom(@CurrentUser() user: UserContext, @Body() dto: CreateRoomDto) {
    return this.chatService.createRoom(user, dto);
  }

  @Get('rooms')
  @RequirePermission(Permission.CHAT_ROOM_VIEW)
  @ApiOperation({ summary: 'List native chat channels accessible to the current user' })
  @ApiResponse({ status: 200, description: 'List of accessible chat rooms' })
  async listRooms(@CurrentUser() user: UserContext) {
    return this.chatService.listRooms(user);
  }

  @Get('rooms/:roomId/messages')
  @RequirePermission(Permission.CHAT_ROOM_VIEW)
  @ApiOperation({ summary: 'Retrieve recent messages for a chat room' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Message stream' })
  async getRoomMessages(
    @CurrentUser() user: UserContext,
    @Param('roomId') roomId: string,
    @Query('limit') limit?: number
  ) {
    return this.chatService.getRoomMessages(user, roomId, limit ? Number(limit) : 50);
  }

  @Post('rooms/:roomId/messages')
  @HttpCode(HttpStatus.CREATED)
  @RequirePermission(Permission.CHAT_MESSAGE_SEND)
  @ApiOperation({ summary: 'Send a message into a chat room with post-mode & office-hour validation' })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  async sendMessage(
    @CurrentUser() user: UserContext,
    @Param('roomId') roomId: string,
    @Body() dto: SendMessageDto
  ) {
    return this.chatService.sendMessage(user, roomId, dto);
  }

  @Post('rooms/:roomId/messages/:messageId/moderate')
  @RequirePermission(Permission.CHAT_MODERATE)
  @ApiOperation({ summary: 'Moderate a message (PIN, UNPIN, or DELETE)' })
  @ApiResponse({ status: 200, description: 'Message moderation applied' })
  async moderateMessage(
    @CurrentUser() user: UserContext,
    @Param('roomId') roomId: string,
    @Param('messageId') messageId: string,
    @Body() dto: ModerateMessageDto
  ) {
    return this.chatService.moderateMessage(user, roomId, messageId, dto);
  }

  @Post('messages/:messageId/report')
  @RequirePermission(Permission.CHAT_MESSAGE_SEND)
  @ApiOperation({ summary: 'Report an inappropriate message for administrator review' })
  @ApiResponse({ status: 201, description: 'Message report submitted' })
  async reportMessage(
    @CurrentUser() user: UserContext,
    @Param('messageId') messageId: string,
    @Body() dto: ReportMessageDto
  ) {
    return this.chatService.reportMessage(user, messageId, dto);
  }

  @Post('rooms/:roomId/participants/:userId/mute')
  @RequirePermission(Permission.CHAT_MODERATE)
  @ApiOperation({ summary: 'Mute or unmute a disruptive participant' })
  @ApiResponse({ status: 200, description: 'Participant mute status updated' })
  async muteParticipant(
    @CurrentUser() user: UserContext,
    @Param('roomId') roomId: string,
    @Param('userId') targetUserId: string,
    @Body() dto: MuteParticipantDto
  ) {
    return this.chatService.muteParticipant(user, roomId, targetUserId, dto);
  }

  @Patch('rooms/:roomId/post-mode')
  @RequirePermission(Permission.CHAT_MODERATE)
  @ApiOperation({ summary: 'Switch channel post mode (TEACHERS_ONLY vs OPEN_DISCUSSION)' })
  @ApiResponse({ status: 200, description: 'Post mode updated' })
  async updatePostMode(
    @CurrentUser() user: UserContext,
    @Param('roomId') roomId: string,
    @Body() dto: UpdatePostModeDto
  ) {
    return this.chatService.updatePostMode(user, roomId, dto);
  }
}
