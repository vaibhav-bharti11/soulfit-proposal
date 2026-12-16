'use client';

import { createContext, useContext } from 'react';

const EditContext = createContext({ editable: false });

export function EditProvider({ editable, children }) {
  return <EditContext.Provider value={{ editable: Boolean(editable) }}>{children}</EditContext.Provider>;
}

export function useEditable() {
  return useContext(EditContext);
}
