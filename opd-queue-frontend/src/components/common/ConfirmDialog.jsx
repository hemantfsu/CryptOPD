import React from 'react';
import Modal from './Modal';
import ActionButton from './ActionButton';

const ConfirmDialog = ({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger'
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} title={title} size="sm">
      <div className="space-y-4">
        <p className="text-gray-700">{message}</p>
        <div className="flex space-x-3 justify-end">
          <ActionButton
            label={cancelText}
            variant="secondary"
            size="sm"
            onClick={onCancel}
          />
          <ActionButton
            label={confirmText}
            variant={variant}
            size="sm"
            onClick={onConfirm}
          />
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
