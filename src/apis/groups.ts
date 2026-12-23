import type { IResponseSpecification } from "@/interfaces";
import type {
  IGroup, IGroupMember, IGroupSave, IGroupSummary, IGroupTask, IGroupTaskSave, IGroupTopic, IGroupTopicSave,
  ITaskSubmission,
} from "@/interfaces/groups";
import type { GroupRole } from "@/interfaces/users";

import { http } from ".";

const GROUPS = "v1/admin/groups";
const TOPICS = "v1/admin/group-topics";
const TASKS = "v1/admin/group-tasks";

// Their lists search by name, under that name
const byName = ({ keyword, ...params }: { keyword?: string }) => ({ ...params, name: keyword });

export const findGroupsApi = (params: object) => http.get<IResponseSpecification<IGroup[]>>(GROUPS, byName(params));
export const findGroupByIdApi = (id: number) => http.get<IGroup>(`${GROUPS}/${id}`);
export const findGroupSummaryApi = (id: number) => http.get<IGroupSummary>(`${GROUPS}/${id}/summary`);
export const createGroupApi = (payload: IGroupSave) => http.post<IGroup>(GROUPS, payload);
export const updateGroupApi = (id: number, payload: IGroupSave) => http.patch<IGroup>(`${GROUPS}/${id}`, payload);
export const deleteGroupApi = (id: number) => http.delete<null>(`${GROUPS}/${id}`);

export const findGroupMembersApi = (groupId: number, params: object) =>
  http.get<IResponseSpecification<IGroupMember[]>>(`${GROUPS}/${groupId}/member-page`, params);
export const addGroupMemberApi = (groupId: number, userId: number, role: GroupRole) =>
  http.post<unknown>(`${GROUPS}/${groupId}/members`, { userId, role });
export const changeGroupMemberRoleApi = (groupId: number, userId: number, role: GroupRole) =>
  http.patch<unknown>(`${GROUPS}/${groupId}/members/${userId}`, { role });
export const approveGroupMemberApi = (groupId: number, userId: number) =>
  http.post<unknown>(`${GROUPS}/${groupId}/members/${userId}/approve`);
// Also refuses somebody who waits
export const removeGroupMemberApi = (groupId: number, userId: number) =>
  http.delete<null>(`${GROUPS}/${groupId}/members/${userId}`);

export const findGroupTopicsApi = (params: object) =>
  http.get<IResponseSpecification<IGroupTopic[]>>(TOPICS, byName(params));
export const findGroupTopicByIdApi = (id: number) => http.get<IGroupTopic>(`${TOPICS}/${id}`);
export const createGroupTopicApi = (payload: IGroupTopicSave) => http.post<IGroupTopic>(TOPICS, payload);
export const updateGroupTopicApi = (id: number, payload: IGroupTopicSave) =>
  http.patch<IGroupTopic>(`${TOPICS}/${id}`, payload);
export const deleteGroupTopicApi = (id: number) => http.delete<null>(`${TOPICS}/${id}`);

export const findGroupTasksApi = (params: object) =>
  http.get<IResponseSpecification<IGroupTask[]>>(TASKS, byName(params));
export const createGroupTaskApi = (payload: IGroupTaskSave) => http.post<IGroupTask>(TASKS, payload);
export const updateGroupTaskApi = (id: number, payload: IGroupTaskSave) =>
  http.patch<IGroupTask>(`${TASKS}/${id}`, payload);
export const deleteGroupTaskApi = (id: number) => http.delete<null>(`${TASKS}/${id}`);
export const findTaskSubmissionsApi = ({ keyword, ...params }: { keyword?: string; groupTaskId: number }) =>
  http.get<IResponseSpecification<ITaskSubmission[]>>(
    "v1/admin/group-task-submissions", { ...params, userName: keyword });
