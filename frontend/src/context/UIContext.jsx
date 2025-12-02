import React, { createContext, useContext, useState } from 'react';

const UIContext = createContext();

export function UIProvider({ children }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState(null); // <--- New State

  // Open modal optionally with data (for AI curation)
  const openModal = (data = null) => {
    setModalData(data);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalData(null); // Clear data on close
  };

  return (
    <UIContext.Provider value={{ isModalOpen, modalData, openModal, closeModal }}>
      {children}
    </UIContext.Provider>
  );
}

export const useUI = () => useContext(UIContext);