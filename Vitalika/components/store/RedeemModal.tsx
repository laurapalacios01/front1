import React from 'react';
import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';

interface RedeemConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  rewardTitle: string;
  cost: number;
}

export function RedeemConfirmModal({
  visible,
  onClose,
  onConfirm,
  rewardTitle,
  cost,
}: RedeemConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>¿Confirmar canje?</Text>
          <Text style={styles.message}>
            ¿Estás seguro que quieres gastar <Text style={styles.bold}>{cost} vits</Text> en{' '}
            <Text style={styles.bold}>{rewardTitle}</Text>?
          </Text>

          <View style={styles.buttonContainer}>
            <Pressable style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </Pressable>
            <Pressable style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmText}>Confirmar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    elevation: 6,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Poppins-Bold',
    color: '#4771b7',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#444',
    textAlign: 'center',
    marginBottom: 24,
  },
  bold: {
    fontFamily: 'Poppins-Bold',
    color: '#d46294',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#66ca95',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#777',
  },
  confirmText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#fff',
  },
});
