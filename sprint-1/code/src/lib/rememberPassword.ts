// WEB: Remember Me also keeps the password in the browser's own password manager
// (Chrome / Edge "Saved passwords"), using the Credential Management API.
// It never goes to the database or to plain browser storage.
type Saved = { email: string; password: string };

function supported(): boolean {
  return typeof window !== 'undefined' && 'PasswordCredential' in window && !!navigator.credentials;
}

export async function getRememberedPassword(email: string): Promise<string> {
  if (!supported()) return '';
  try {
    const cred: any = await navigator.credentials.get({ password: true, mediation: 'optional' } as any);
    if (cred && cred.type === 'password' && String(cred.id).toLowerCase() === email.trim().toLowerCase()) {
      return String(cred.password ?? '');
    }
  } catch {
    // The browser said no or has nothing saved.
  }
  return '';
}

export async function saveRememberedPassword(remember: boolean, email: string, password: string) {
  if (!supported()) return;
  try {
    if (remember) {
      const PasswordCredentialCtor = (window as any).PasswordCredential;
      await navigator.credentials.store(new PasswordCredentialCtor({ id: email.trim(), password, name: email.trim() } as Saved & { id: string; name: string }));
    } else {
      await navigator.credentials.preventSilentAccess();
    }
  } catch (e) {
    console.warn('Remember Me: the browser did not save the password', e);
  }
}
