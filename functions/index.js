const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

const db = admin.database();
const messaging = admin.messaging();

// Trigger when new chat message is added
exports.sendChatNotification = functions.database
  .ref('/chat/messages/{messageId}')
  .onCreate(async (snapshot, context) => {
    const message = snapshot.val();
    const senderId = message.userId;
    const senderName = message.username || 'Someone';
    const messageText = message.text || '';
    
    console.log('New message from:', senderName, 'Text:', messageText);
    
    try {
      // Get all users
      const usersSnapshot = await db.ref('users').once('value');
      const users = usersSnapshot.val();
      
      if (!users) {
        console.log('No users found');
        return null;
      }
      
      const tokens = [];
      
      // Collect FCM tokens from all users except sender
      for (const userId in users) {
        if (userId === senderId) continue; // Don't notify sender
        
        const user = users[userId];
        if (user.fcmTokens) {
          for (const tokenKey in user.fcmTokens) {
            const tokenData = user.fcmTokens[tokenKey];
            if (tokenData.token) {
              tokens.push(tokenData.token);
            }
          }
        }
      }
      
      if (tokens.length === 0) {
        console.log('No FCM tokens found');
        return null;
      }
      
      console.log('Sending to', tokens.length, 'devices');
      
      // Prepare notification
      const payload = {
        notification: {
          title: senderName,
          body: messageText.length > 100 ? messageText.substring(0, 100) + '...' : messageText,
          icon: message.avatarUrl || '/images/icons/logo-192.png',
          click_action: 'https://movie-quiz-c7919.web.app/#chat'
        },
        data: {
          type: 'chat',
          senderId: senderId,
          senderName: senderName,
          messageText: messageText
        }
      };
      
      // Send to all tokens
      const response = await messaging.sendEachForMulticast({
        tokens: tokens,
        notification: payload.notification,
        data: payload.data,
        webpush: {
          fcmOptions: {
            link: 'https://movie-quiz-c7919.web.app/#chat'
          }
        }
      });
      
      console.log('Notifications sent:', response.successCount, 'success,', response.failureCount, 'failed');
      
      // Remove invalid tokens
      if (response.failureCount > 0) {
        const tokensToRemove = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            const errorCode = resp.error?.code;
            if (errorCode === 'messaging/invalid-registration-token' ||
                errorCode === 'messaging/registration-token-not-registered') {
              tokensToRemove.push(tokens[idx]);
            }
          }
        });
        
        // Remove invalid tokens from database
        for (const token of tokensToRemove) {
          const tokenKey = token.substring(0, 20);
          for (const userId in users) {
            if (users[userId].fcmTokens?.[tokenKey]) {
              await db.ref(`users/${userId}/fcmTokens/${tokenKey}`).remove();
              console.log('Removed invalid token for user:', userId);
            }
          }
        }
      }
      
      return response;
    } catch (error) {
      console.error('Error sending notifications:', error);
      return null;
    }
  });
