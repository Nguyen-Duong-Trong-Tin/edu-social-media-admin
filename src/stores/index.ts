import { createStore } from "vuex";
import roles from "./modules/roles";
import permissions from "./modules/permissions";
import settingSidebarLinks from "./modules/settingSidebarLinks";
import accounts from "./modules/accounts";
import users from "./modules/users";
import groupTopics from "./modules/groupTopics";
import groups from "./modules/groups";
import groupArticles from "./modules/groupArticles";
import userArticles from "./modules/userArticles";
import groupTasks from "./modules/groupTasks";
import groupTaskSubmissions from "./modules/groupTaskSubmissions";
import chatRooms from "./modules/chatRooms";
import chatMessages from "./modules/chatMessages";
import meetings from "./modules/meetings";
import meetingRecordings from "./modules/meetingRecordings";
import friendships from "./modules/friendships";
import reports from "./modules/reports";

export default createStore({
  state: {},
  getters: {},
  mutations: {},
  actions: {},
  modules: {
    roles,
    permissions,
    settingSidebarLinks,
    accounts,
    users,
    groupTopics,
    groups,
    groupArticles,
    userArticles,
    groupTasks,
    groupTaskSubmissions,
    chatRooms,
    chatMessages,
    meetings,
    meetingRecordings,
    friendships,
    reports,
  },
});
