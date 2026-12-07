import { createContext, useContext } from "react";
export const AdminEditContext = createContext(false);
export const useAdminEdit = () => useContext(AdminEditContext);