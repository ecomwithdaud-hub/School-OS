export type RoomType = 'CLASS_GROUP' | 'SUBJECT_GROUP' | 'DIRECT_1ON1' | 'STAFF_GROUP' | 'BROADCAST';
export type PostMode = 'TEACHERS_ONLY' | 'OPEN_DISCUSSION';
export type MessageType = 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'SYSTEM_NOTICE';
export type ChatMemberRole = 'OWNER' | 'MODERATOR' | 'MEMBER';
export type ReportStatus = 'PENDING' | 'RESOLVED' | 'DISMISSED';

export interface ChatRoomDto {
  id: string;
  schoolId: string;
  campusId?: string | null;
  sectionId?: string | null;
  name: string;
  roomType: RoomType;
  postMode: PostMode;
  isArchived: boolean;
  officeHoursStart?: string | null;
  officeHoursEnd?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatParticipantDto {
  id: string;
  roomId: string;
  userId: string;
  role: ChatMemberRole;
  isMuted: boolean;
  mutedUntil?: Date | null;
  lastReadAt?: Date | null;
  joinedAt: Date;
}

export interface ChatMessageDto {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  messageType: MessageType;
  mediaUrl?: string | null;
  isPinned: boolean;
  isDeleted: boolean;
  deletedByUserId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MessageReportDto {
  id: string;
  messageId: string;
  reportedByUserId: string;
  reason: string;
  status: ReportStatus;
  reviewedByUserId?: string | null;
  createdAt: Date;
}
