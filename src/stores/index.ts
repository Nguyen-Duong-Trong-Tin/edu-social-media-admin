import { createStore } from "vuex";

import accounts from "./modules/accounts";
import reports from "./modules/reports";

// Only what several pages share. Pages load the rest themselves: see composables/useRemote and useListQuery
export default createStore({ modules: { accounts, reports } });
