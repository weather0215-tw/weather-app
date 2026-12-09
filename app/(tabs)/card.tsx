import { PageHeader } from '@/features/shell/page-header';
import { DisasterCardContent } from '@/features/disaster-card/disaster-card-content';
import { Screen } from '@/ui';

export default function DisasterCardTab() {
  return (
    <Screen scroll header={<PageHeader title="數位防災卡" subtitle="個人緊急資訊" showBack={false} />}>
      <DisasterCardContent location="臺中市西屯區" />
    </Screen>
  );
}
