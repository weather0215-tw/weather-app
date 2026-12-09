import { router, useLocalSearchParams } from 'expo-router';
import { BottomSheet } from '@/ui';
import { DisasterCardContent } from '@/features/disaster-card/disaster-card-content';

/** 數位防災卡（透明 Modal）：與底部「防災卡」tab 共用同一份內容。 */
export default function DisasterCardScreen() {
  const params = useLocalSearchParams<{ location?: string }>();
  const location = params.location ?? '臺中市西屯區';

  return (
    <BottomSheet
      visible
      embedded
      onClose={() => router.back()}
      title="數位防災卡"
      height="auto"
    >
      <DisasterCardContent location={location} />
    </BottomSheet>
  );
}
