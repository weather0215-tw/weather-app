import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'siren.notice.accepted.v2';

let memoryAccepted: boolean | null = null;

/** 是否已確認過警笛注意事項；讀取失敗時視為尚未確認。 */
export async function hasAcceptedSirenNotice(): Promise<boolean> {
  if (memoryAccepted !== null) return memoryAccepted;
  try {
    memoryAccepted = (await AsyncStorage.getItem(STORAGE_KEY)) === '1';
  } catch {
    memoryAccepted = false;
  }
  return memoryAccepted;
}

/** 記住使用者已同意遵守規範；寫入失敗時至少本次仍視為已同意。 */
export async function acceptSirenNotice(): Promise<void> {
  memoryAccepted = true;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // 靜默失敗：下次啟動會重新顯示，不影響本次操作。
  }
}

/** 開發測試用：清除已同意狀態，讓下次按警笛時重新顯示注意事項。 */
export async function resetSirenNotice(): Promise<void> {
  memoryAccepted = false;
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // 靜默失敗：至少本次執行期間會重新顯示。
  }
}
