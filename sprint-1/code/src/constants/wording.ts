// Single source of truth for every word the user sees.
// These must match the Use Case, HTA, FSM, Control Flow, DFD and Sequence diagrams exactly.
// Change wording HERE only, then update the diagrams and the wording spreadsheet.

export const ROLES = ['Team Member', 'Manager', 'Admin'] as const;
export type Role = (typeof ROLES)[number];

export const W = {
  appName: 'Software Teams',
  tagline: 'AI-enhanced task management, built for developers.',

  screens: {
    welcome: 'Welcome',
    aboutMe: 'About Me',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    verifyEmail: 'Verify Email',
    resetPassword: 'Reset Password',
    locked: 'Locked',
    teamMemberDashboard: 'Team Member Dashboard',
    managerDashboard: 'Manager Dashboard',
    adminDashboard: 'Admin Dashboard',
  },

  buttons: {
    signIn: 'Sign In',
    signUp: 'Sign Up',
    forgotPassword: 'Forgot Password?',
    clickHere: 'Click here',
    aboutMe: 'About Me',
    submit: 'Submit',
    back: 'Back',
    signOut: 'Sign Out',
    rememberMe: 'Remember Me',
  },

  fields: {
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    newPassword: 'New Password',
    confirmNewPassword: 'Confirm New Password',
  },

  errors: {
    invalidCredentials: 'Invalid email or password',
    emailExists: 'Email already exists',
    passwordsDoNotMatch: 'Passwords do not match',
    accountLocked: 'Account locked. Try again in 5 minutes.',
    // Added in Sprint 1 build — add these to the wording spreadsheet too
    fillEveryField: 'Fill in every field',
    invalidEmail: 'Enter a valid email',
    weakPassword: 'Password must be at least 6 characters',
    resetLinkExpired: 'This reset link has expired. Request a new one.',
    generic: 'Something went wrong. Try again.',
  },

  requiredNote: '* Required',
  showPassword: 'Show password',
  hidePassword: 'Hide password',

  // Face ID / Fingerprint. {method} is always filled with "Face ID / Fingerprint",
  // the same words as the diagrams, on phones and on the web.
  biometric: {
    label: 'Face ID / Fingerprint',
    useNextTime: 'Use {method} next time',
    signInWith: 'Use {method}',
    turnOff: 'Turn off {method} sign-in',
    prompt: 'Sign In to Software Teams',
    notRecognized: '{method} sign-in didn\u2019t work. Sign In with your password.',
    setUpFailed: '{method} wasn\u2019t turned on. You can try again next time you Sign In.',
  },

  notices: {
    accountCreated: 'Account created. Sign In to continue.',
    resetEmailSent: 'Check your email for a reset link.',
    passwordUpdated: 'Password updated. Sign In with your new password.',
  },

  aboutMe: {
    intro: 'Software Teams is an AI-balanced task management app built for small software teams. It keeps every person’s workload visible and fair, so no one is overloaded and nothing slips through the cracks.',
    sections: [
      {
        heading: 'Our Mission',
        lines: [
          'Small teams don’t need enterprise tools full of sprints, epics and story points. They need one clear board that shows who is working on what, and helps hand out new work fairly.',
        ],
      },
      {
        heading: 'Who It’s For',
        lines: [
          'Team Members see their own tasks and move them from To Do to In Progress to Done.',
          'Managers create and assign tasks and see the whole team’s workload.',
          'Admins manage access, such as making a Team Member a Manager.',
        ],
      },
      {
        heading: 'Built With',
        lines: ['React Native and Expo (one app for iOS, Android and the web), Firebase Authentication, Cloud Firestore and Cloud Functions.'],
      },
    ],
    credits: [
      'Designed and developed by Sania Sadaf',
      'Version 1.0',
    ],
  },

  dashboards: {
    teamMember: 'Your tasks will appear here.',
    manager: 'Your team board and workload view will appear here.',
    admin: 'Account and role management will appear here.',
    signedInAs: 'Signed in as',
  },
} as const;
