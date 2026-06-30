/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Provider with Gmail and Docs scopes
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
provider.addScope('https://www.googleapis.com/auth/documents.readonly');

// Also request drive.metadata.readonly in case user wants to browse their Docs list.
// If not allowed, we gracefully fall back to Doc URL import.
provider.addScope('https://www.googleapis.com/auth/drive.metadata.readonly');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      // In Firebase Auth popup flow, the credential accessToken is not automatically 
      // persisted in local state by onAuthStateChanged directly.
      // We will read it from session/memory cache, or re-sign in if needed.
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else {
        // If we don't have the token in memory, we need the user to click sign-in 
        // to re-establish the OAuth credentials.
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Google Sign-In with popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Google Workspace authentication.');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Workspace Sign-In error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Sign out
export const googleSignOut = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// Fetch real emails from Gmail API
export const fetchGmailEmails = async (token: string) => {
  try {
    const listRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=8', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!listRes.ok) {
      throw new Error(`Gmail API returned status ${listRes.status}`);
    }

    const listData = await listRes.json();
    if (!listData.messages || listData.messages.length === 0) {
      return [];
    }

    const emails = [];
    for (const msg of listData.messages) {
      try {
        const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (detailRes.ok) {
          const detail = await detailRes.json();
          const headers = detail.payload?.headers || [];
          const subject = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
          const from = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
          const dateVal = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || '';
          
          let receivedStr = 'Recent';
          if (dateVal) {
            try {
              const d = new Date(dateVal);
              receivedStr = d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            } catch (err) {
              receivedStr = 'Recent';
            }
          }

          emails.push({
            id: `gmail-${detail.id}`,
            type: 'Gmail' as const,
            title: subject,
            subtitle: `From: ${from}`,
            receivedAtOrDate: receivedStr,
            snippet: detail.snippet || 'No snippet preview',
            processed: false,
            rawContent: `Email Subject: ${subject}\nFrom: ${from}\nDate: ${dateVal}\nSnippet: ${detail.snippet}\n\nBody Contents:\n${detail.snippet}`
          });
        }
      } catch (err) {
        console.error('Failed to fetch details for message', msg.id, err);
      }
    }
    return emails;
  } catch (error) {
    console.error('Error fetching Gmail messages:', error);
    throw error;
  }
};

// Fetch real Google Doc details using Docs API
export const fetchGoogleDocContent = async (token: string, documentId: string) => {
  try {
    const res = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`Docs API returned status ${res.status}`);
    }

    const doc = await res.json();
    const title = doc.title || 'Untitled Google Doc';
    
    // Parse structural elements of the Google Doc to extract body text
    let bodyText = '';
    const body = doc.body || {};
    const content = body.content || [];
    
    for (const elem of content) {
      if (elem.paragraph) {
        const elements = elem.paragraph.elements || [];
        for (const part of elements) {
          if (part.textRun) {
            bodyText += part.textRun.content || '';
          }
        }
      }
    }

    return {
      title,
      bodyText: bodyText.trim()
    };
  } catch (error) {
    console.error('Error fetching Google Doc:', error);
    throw error;
  }
};

// List recent Google Docs from Drive API (falls back gracefully if metadata scope not fully approved)
export const listRecentGoogleDocs = async (token: string) => {
  try {
    const q = encodeURIComponent("mimeType = 'application/vnd.google-apps.document'");
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=8&fields=files(id,name,modifiedTime)`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      console.warn('Drive metadata list returned non-ok status, fallback enabled:', res.status);
      return [];
    }

    const data = await res.json();
    if (!data.files) return [];

    return data.files.map((file: any) => {
      let modifiedStr = 'Recent';
      if (file.modifiedTime) {
        try {
          const d = new Date(file.modifiedTime);
          modifiedStr = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        } catch (_) {}
      }

      return {
        id: `docs-${file.id}`,
        type: 'Docs' as const,
        title: file.name || 'Untitled Document',
        subtitle: `Doc ID: ${file.id}`,
        receivedAtOrDate: modifiedStr,
        snippet: 'Google Doc ready for AI deadline and requirement analysis',
        processed: false,
        rawContent: `Google Document Title: ${file.name}\nGoogle Document ID: ${file.id}`
      };
    });
  } catch (err) {
    console.warn('Drive metadata scope is not authorized or failed, falling back gracefully.', err);
    return [];
  }
};
