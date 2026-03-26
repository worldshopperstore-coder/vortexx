import { api } from './api';

export interface FriendUser {
  id: string;
  username: string;
  displayName: string;
  tag: string;
  avatarKey: string | null;
  status: string;
}

export interface FriendRequest {
  id: string;
  sender: FriendUser;
  receiver: FriendUser;
  createdAt: string;
}

export interface Friend {
  id: string;
  friend: FriendUser;
  createdAt: string;
}

export interface BlockedUser {
  id: string;
  blocked: FriendUser;
  createdAt: string;
}

export const friendService = {
  async getFriends(): Promise<Friend[]> {
    const { data } = await api.get('/friends');
    return data;
  },

  async getPendingRequests(): Promise<FriendRequest[]> {
    const { data } = await api.get('/friends/requests/pending');
    return data;
  },

  async getSentRequests(): Promise<FriendRequest[]> {
    const { data } = await api.get('/friends/requests/sent');
    return data;
  },

  async sendRequest(usernameWithTag: string): Promise<void> {
    const [username, tag] = usernameWithTag.split('#');
    await api.post('/friends/request', { username, tag });
  },

  async acceptRequest(requestId: string): Promise<void> {
    await api.post(`/friends/request/${requestId}/accept`);
  },

  async declineRequest(requestId: string): Promise<void> {
    await api.post(`/friends/request/${requestId}/decline`);
  },

  async removeFriend(friendId: string): Promise<void> {
    await api.delete(`/friends/${friendId}`);
  },

  async getBlocked(): Promise<BlockedUser[]> {
    const { data } = await api.get('/friends/blocked');
    return data;
  },

  async blockUser(userId: string): Promise<void> {
    await api.post(`/friends/block/${userId}`);
  },

  async unblockUser(userId: string): Promise<void> {
    await api.delete(`/friends/block/${userId}`);
  },
};
