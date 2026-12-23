import type { IResponseSpecification } from "@/interfaces";
import type { IChatMessage, IChatRoom } from "@/interfaces/chats";

import { http } from ".";

export const findChatRoomsApi = ({ keyword, ...params }: { keyword?: string; groupId: number }) =>
  http.get<IResponseSpecification<IChatRoom[]>>("v1/admin/chat-rooms", { ...params, name: keyword, type: "GROUP" });
export const updateChatRoomApi = (id: number, payload: { name?: string; isActive?: boolean }) =>
  http.patch<IChatRoom>(`v1/admin/chat-rooms/${id}`, payload);

export const findChatMessagesApi = ({ keyword, ...params }: { keyword?: string; chatRoomId: number }) =>
  http.get<IResponseSpecification<IChatMessage[]>>("v1/admin/chat-messages", { ...params, content: keyword });
export const deleteChatMessageApi = (id: number) => http.delete<null>(`v1/admin/chat-messages/${id}`);
