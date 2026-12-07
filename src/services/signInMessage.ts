export function signInMessage(cause: unknown) {
  const code = cause && typeof cause === 'object' && 'code' in cause ? String(cause.code) : '';
  const message = cause instanceof Error ? cause.message : '';
  if (code === '10' || code === 'DEVELOPER_ERROR') return 'Google could not match this app to its Android registration (code 10). Open EduServe below for your records.';
  if (code === 'PLAY_SERVICES_NOT_AVAILABLE' || code === '4' && /play services/i.test(message)) return 'Update Google Play services on this phone, then try again.';
  if (code === '7' || /network|fetch|abort|certificates unavailable/i.test(message)) return 'Could not reach the sign-in service. Check your connection and try again.';
  if (message.startsWith('Choose your university')) return 'Choose your Karunya-managed Google account in the account picker.';
  if (/admin_policy_enforced|access_denied|access_not_configured/i.test(message)) return 'Google blocked access for this account. Open EduServe below or contact your campus Google administrator.';
  if (/expired/i.test(message)) return 'Your Google sign-in expired or was issued for a different app. Choose your campus account again.';
  return 'Google could not finish sign-in. Try again or open EduServe below.';
}
