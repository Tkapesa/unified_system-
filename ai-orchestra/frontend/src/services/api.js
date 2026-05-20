export async function callOrchestrator(task, data) {
  try {
    const response = await fetch("http://localhost:8001/process", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ task, data }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("API Error:", error);
    return null;
  }
}

export async function callChatService(payload) {
  try {
    const response = await fetch("http://localhost:8004/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Chat API Error:", error);
    return null;
  }
}

// Conversation management functions
export async function createConversation(character, title) {
  try {
    const response = await fetch("http://localhost:8004/conversations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ character, title }),
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Create Conversation Error:", error);
    return null;
  }
}

export async function getConversation(conversationId) {
  try {
    const response = await fetch(`http://localhost:8004/conversations/${conversationId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Get Conversation Error:", error);
    return null;
  }
}

export async function listConversations(character) {
  try {
    const url = character 
      ? `http://localhost:8004/conversations?character=${encodeURIComponent(character)}`
      : "http://localhost:8004/conversations";
    
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return [];
    }

    return await response.json();
  } catch (error) {
    console.error("List Conversations Error:", error);
    return [];
  }
}

export async function addMessageToConversation(conversationId, character, message) {
  try {
    const response = await fetch(`http://localhost:8004/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ character, message }),
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Add Message Error:", error);
    return null;
  }
}

export async function deleteConversation(conversationId) {
  try {
    const response = await fetch(`http://localhost:8004/conversations/${conversationId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    console.error("Delete Conversation Error:", error);
    return false;
  }
}