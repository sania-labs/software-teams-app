// Fills {method} in wording strings, e.g. fill(W.biometric.signInWith, 'Face ID').
export const fill = (text: string, method: string) => text.replace('{method}', method);
