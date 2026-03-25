import { Controller, Get, Post, Delete, Body, Param, UseGuards, HttpCode, HttpStatus, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';
import { FriendsService } from './friends.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Friends')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard)
@Controller('friends')
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Get()
  getFriends(@CurrentUser() user: any) { return this.friendsService.getFriends(user.id); }

  @Get('requests/pending')
  getPending(@CurrentUser() user: any) { return this.friendsService.getPendingRequests(user.id); }

  @Get('requests/sent')
  getSent(@CurrentUser() user: any) { return this.friendsService.getSentRequests(user.id); }

  @Post('request')
  sendRequest(
    @CurrentUser() user: any,
    @Body('username') username: string,
    @Body('tag') tag: string,
  ) { return this.friendsService.sendFriendRequest(user.id, username, tag); }

  @Post('request/:id/accept')
  @HttpCode(HttpStatus.OK)
  acceptRequest(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.friendsService.acceptFriendRequest(id, user.id);
  }

  @Post('request/:id/decline')
  @HttpCode(HttpStatus.OK)
  declineRequest(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: any) {
    return this.friendsService.declineFriendRequest(id, user.id);
  }

  @Delete(':friendId')
  @HttpCode(HttpStatus.OK)
  removeFriend(@CurrentUser() user: any, @Param('friendId', ParseUUIDPipe) friendId: string) {
    return this.friendsService.removeFriend(user.id, friendId);
  }

  @Get('blocked')
  getBlocked(@CurrentUser() user: any) { return this.friendsService.getBlockedUsers(user.id); }

  @Post('block/:userId')
  @HttpCode(HttpStatus.OK)
  block(@CurrentUser() user: any, @Param('userId', ParseUUIDPipe) userId: string) {
    return this.friendsService.blockUser(user.id, userId);
  }

  @Delete('block/:userId')
  @HttpCode(HttpStatus.OK)
  unblock(@CurrentUser() user: any, @Param('userId', ParseUUIDPipe) userId: string) {
    return this.friendsService.unblockUser(user.id, userId);
  }
}
