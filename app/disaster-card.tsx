import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Svg, { Path } from 'react-native-svg';
import { BottomSheet, Button, Text } from '@/ui';
import { useTheme } from '@/theme/ThemeProvider';

/** 示意資料；正式版改由設定頁編輯並存在本機。 */
const demoProfile = {
  name: '王小明',
  subName: 'Wang Xiao-Ming',
  bloodType: 'O 型',
  birthday: '1990/01/01',
  emergencyContact: { name: '王大華（家人）', phone: '0912-345-678', dial: '0912345678' },
  conditions: '高血壓，每日固定服藥',
  allergies: '青黴素（Penicillin）',
  shelter: '臺中市北區立人國民小學',
  meetingPoint: '北區區公所前廣場',
};

const USER_AVATAR_PATH =
  'M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5Zm0 2.5c-3.34 0-10 1.67-10 5V22h20v-2.5c0-3.33-6.66-5-10-5Z';

/** QR code 圖示。 */
const QR_CODE_PATH =
  'M16 17V16H13V13H16V15H18V17H17V19H15V21H13V18H15V17H16ZM21 21H17V19H19V17H21V21ZM3 3H11V11H3V3ZM13 3H21V11H13V3ZM3 13H11V21H3V13ZM18 13H21V15H18V13ZM6 6V8H8V6H6ZM6 16V18H8V16H6ZM16 6V8H18V6H16Z';

function dial(number: string) {
  void Linking.openURL(`tel:${number}`).catch(() => {});
}

function GridField({
  label,
  value,
  subValue,
  onPress,
}: {
  label: string;
  value: string;
  subValue?: string;
  onPress?: () => void;
}) {
  const content = (
    <View style={{ flex: 1, gap: 2 }}>
      <Text variant="caption" tone="tertiary">{label}</Text>
      <Text
        variant="bodyLarge"
        tone={onPress ? 'brand' : 'primary'}
      >
        {value}
      </Text>
      {subValue ? (
        <Text variant="micro" tone={onPress ? 'brand' : 'tertiary'}>
          {subValue}
        </Text>
      ) : null}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value} ${subValue ?? ''}，點擊撥打`}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.65 : 1 })}
    >
      {content}
    </Pressable>
  );
}

function SectionTag({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
      <View
        style={{
          paddingHorizontal: theme.space.sm,
          paddingVertical: 3,
          borderRadius: theme.radius.sm,
          backgroundColor: theme.color.brandSoft,
        }}
      >
        <Text variant="micro" tone="brand" style={{ fontWeight: '700', letterSpacing: 0.5 }}>
          {label}
        </Text>
      </View>
      <View style={{ flex: 1, height: 1, backgroundColor: theme.color.divider }} />
    </View>
  );
}

function NumberedItem({ index, label, value }: { index: number; label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.color.surfaceSunken,
          borderWidth: 1,
          borderColor: theme.color.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text variant="micro" tone="secondary" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
          {index}
        </Text>
      </View>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: theme.space.xs, flexWrap: 'wrap' }}>
        <Text variant="caption" tone="tertiary">{label}</Text>
        <Text variant="bodyStrong">{value}</Text>
      </View>
    </View>
  );
}

/** 數位防災卡：外部卡片內包資訊卡，左上方有圓形大頭貼、大名與副名。 */
export default function DisasterCardScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ location?: string }>();
  const location = params.location ?? '臺中市 北區';
  const [qrVisible, setQrVisible] = useState(false);

  const qrPayload = [
    '數位防災卡（示意資料）',
    `姓名：${demoProfile.name}（${demoProfile.subName}）`,
    `地點：${location}`,
    `血型：${demoProfile.bloodType}`,
    `生日：${demoProfile.birthday}`,
    `緊急聯絡人：${demoProfile.emergencyContact.name} ${demoProfile.emergencyContact.phone}`,
    `緊急集合點：${demoProfile.meetingPoint}`,
    `慢性病／用藥：${demoProfile.conditions}`,
    `過敏藥物：${demoProfile.allergies}`,
    `避難收容處所：${demoProfile.shelter}`,
  ].join('\n');

  return (
    <>
      <BottomSheet
        visible
        embedded
        onClose={() => router.back()}
        title="數位防災卡"
        height="auto"
        headerActions={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="顯示防災卡 QR code"
            hitSlop={8}
            onPress={() => setQrVisible(true)}
            style={({ pressed }) => ({
              width: theme.space.xxxl,
              height: theme.space.xxxl,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.pill,
              backgroundColor: theme.color.surfaceSunken,
              transform: [{ scale: pressed ? 0.95 : 1 }],
            })}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24" fill={theme.color.textSecondary}>
              <Path d={QR_CODE_PATH} />
            </Svg>
          </Pressable>
        }
      >
        {/* 外部卡片底（包著上方大頭貼＋大名／副名，以及內部白色資訊卡） */}
        <View
          style={{
            padding: theme.space.md,
            borderRadius: theme.radius.card,
            borderCurve: 'continuous',
            borderWidth: 1,
            borderColor: theme.color.border,
            backgroundColor: theme.color.surfaceAlt,
            gap: theme.space.md,
          }}
        >
          {/* 外部卡片左上方：圓形大頭貼、大名與副名 */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.space.md,
              paddingHorizontal: theme.space.xs,
              paddingTop: theme.space.xs,
            }}
          >
            <View
              accessibilityRole="image"
              accessibilityLabel={`${demoProfile.name} 大頭貼`}
              style={{
                width: 48,
                height: 48,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.color.brand,
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <Svg width={26} height={26} viewBox="0 0 24 24" fill={theme.color.onBrand}>
                <Path d={USER_AVATAR_PATH} />
              </Svg>
            </View>

            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="h3" numberOfLines={1} style={{ fontWeight: '700' }}>
                {demoProfile.name}
              </Text>
              <Text variant="caption" tone="tertiary" numberOfLines={1}>
                {demoProfile.subName}・{location}
              </Text>
            </View>
          </View>

          {/* 內部資訊卡 */}
          <View
            style={{
              padding: theme.space.lg,
              borderRadius: theme.radius.lg,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: theme.color.divider,
              backgroundColor: theme.color.surface,
              boxShadow: theme.shadow.e1,
              gap: theme.space.lg,
            }}
          >
            {/* 第一列雙欄資訊 */}
            <View style={{ flexDirection: 'row', gap: theme.space.lg }}>
              <GridField label="血型" value={demoProfile.bloodType} />
              <GridField label="生日" value={demoProfile.birthday} />
            </View>

            {/* 第二列雙欄資訊 */}
            <View style={{ flexDirection: 'row', gap: theme.space.lg }}>
              <GridField
                label="緊急聯絡人"
                value={demoProfile.emergencyContact.name}
                subValue={`${demoProfile.emergencyContact.phone} ›`}
                onPress={() => dial(demoProfile.emergencyContact.dial)}
              />
              <GridField label="緊急集合點" value={demoProfile.meetingPoint} />
            </View>

            {/* 分隔標籤與編號項目（比照參考圖下方區塊） */}
            <SectionTag label="醫療與避難資訊" />

            <View style={{ gap: theme.space.sm }}>
              <NumberedItem index={1} label="慢性病／用藥：" value={demoProfile.conditions} />
              <NumberedItem index={2} label="過敏藥物：" value={demoProfile.allergies} />
              <NumberedItem index={3} label="避難收容處所：" value={demoProfile.shelter} />
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
          <View style={{ flex: 1 }}>
            <Button label="撥打 119" full accessibilityLabel="撥打 119 尋求協助" onPress={() => dial('119')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="撥打 110" variant="secondary" full accessibilityLabel="撥打 110 報警" onPress={() => dial('110')} />
          </View>
        </View>

        <Text variant="micro" tone="tertiary" style={{ textAlign: 'center' }}>
          示意資料，非實際個人資料・正式版可於設定編輯
        </Text>
      </BottomSheet>

      <BottomSheet visible={qrVisible} onClose={() => setQrVisible(false)} title="防災卡 QR code" height="half">
        <View style={{ alignItems: 'center', gap: theme.space.lg, paddingTop: theme.space.sm }}>
          <View
            style={{
              padding: theme.space.lg,
              borderRadius: theme.radius.lg,
              borderCurve: 'continuous',
              borderWidth: 1,
              borderColor: theme.color.border,
              backgroundColor: '#FFFFFF',
            }}
          >
            <QRCode value={qrPayload} size={216} backgroundColor="#FFFFFF" color="#000000" ecl="M" />
          </View>
          <View style={{ alignItems: 'center', gap: theme.space.xs }}>
            <Text variant="bodyStrong" style={{ textAlign: 'center' }}>
              {demoProfile.name}・{demoProfile.subName}
            </Text>
            <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
              讓他人以手機相機掃描，即可讀取這張防災卡的重點資訊。
            </Text>
          </View>
        </View>
      </BottomSheet>
    </>
  );
}
