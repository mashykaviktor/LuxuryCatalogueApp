import { router } from 'expo-router';

// Shared by every screen's back button (product detail, wishlist). Opened
// via a deep link (a shared product URL, a fresh Expo Go launch) there's no
// push history for router.back() to use — it would silently do nothing —
// so this falls back to replacing with the catalogue instead.
export function navigateBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}
