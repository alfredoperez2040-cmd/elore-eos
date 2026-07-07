// Sistema de Notificaciones - Elöre CRM
// Usando Firebase Cloud Messaging

import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { db } from './firebase';
import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';

// Configuración de FCM
const messaging = getMessaging();

// Solicitar permiso para notificaciones
export async function requestNotificationPermission() {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY
      });
      return token;
    }
    return null;
  } catch (error) {
    console.error('Error obteniendo token de notificación:', error);
    return null;
  }
}

// Escuchar notificaciones en primer plano
export function onForegroundMessage(callback) {
  return onMessage(messaging, (payload) => {
    callback(payload);
  });
}

// Crear notificación en Firestore
export async function createNotification(notification) {
  const notificationsRef = collection(db, 'notifications');
  await addDoc(notificationsRef, {
    ...notification,
    createdAt: new Date(),
    read: false
  });
}

// Programar recordatorio de etapa
export async function scheduleStageReminder(clientId, stage, days = 1) {
  const reminderDate = new Date();
  reminderDate.setDate(reminderDate.getDate() + days);
  
  await createNotification({
    type: 'stage_reminder',
    clientId,
    stage,
    scheduledFor: reminderDate.toISOString(),
    title: 'Recordatorio de Etapa',
    body: `Tienes una etapa pendiente por completar`
  });
}

// Programar recordatorio de pago
export async function schedulePaymentReminder(clientId, amount, days = 3) {
  const reminderDate = new Date();
  reminderDate.setDate(reminderDate.getDate() + days);
  
  await createNotification({
    type: 'payment_reminder',
    clientId,
    amount,
    scheduledFor: reminderDate.toISOString(),
    title: 'Recordatorio de Pago',
    body: `Pago pendiente de $${amount} MXN`
  });
}

// Obtener notificaciones no leídas
export function getUnreadNotifications(userId, callback) {
  const notificationsRef = collection(db, 'notifications');
  const q = query(
    notificationsRef, 
    where('userId', '==', userId),
    where('read', '==', false)
  );
  
  return onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(notifications);
  });
}