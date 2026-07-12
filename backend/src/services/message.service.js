import messages from "../data/messages.js";

let nextId = messages.length + 1;

export function getAllMessages() {
  return messages;
}

export function getMessagesAfter(afterId = 0) {
  return messages.filter(
    (message) => message.id > afterId
  );
}

export function createMessage({ user, content }) {
  const newMessage = {
    id: nextId++,
    user,
    content,
    sentAt: new Date().toISOString()
  };

  messages.push(newMessage);

  return newMessage;
}