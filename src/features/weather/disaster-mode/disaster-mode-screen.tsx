import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import {
  Badge,
  BottomSheet,
  Button,
  Screen,
  SectionHeader,
  Skeleton,
  StateMessage,
  Surface,
  Text,
  useToast,
} from '@/ui';
import { playSiren, SOS_ONE_SHOT_MS } from '@/lib/siren';
import { AppHeader } from '@/features/shell/app-header';
import { HourlyStrip } from '../hourly-strip';
import { useSirenNotice } from '../siren-notice';
import { SirenTorch } from '../siren-torch';
import { previewStateLabels, type PreviewState } from '../fixtures';
import { ActionChecklist, AlertTimeline, OtherAlertsList } from './alert-sections';
import { DisasterModeStrip } from './disaster-mode-strip';
import { PrimaryAlertCard } from './primary-alert-card';
import { SeismicIntensitySheet } from './seismic-intensity-sheet';
import { severityColors, severityLabels } from './severity';
import type { DisasterAlert, DisasterScenario } from './types';
import { EmergencyBar, EmergencyCard, ForecastDisclosure, WeatherSummaryRow } from './weather-sections';

export interface DisasterModeScreenProps {
  scenario: DisasterScenario;
  previewState: PreviewState;
}

function DisasterSkeleton() {
  const theme = useTheme();
  return (
    <>
      <Surface elevation="e2" padding="xl">
        <View style={{ gap: theme.space.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Skeleton width={86} height={22} radius={theme.radius.pill} />
            <Skeleton width={70} height={12} />
          </View>
          <Skeleton height={28} width="82%" />
          <Skeleton height={16} width="60%" />
          <Skeleton height={64} radius={theme.radius.lg} />
          <View style={{ flexDirection: 'row', gap: theme.space.sm }}>
            <Skeleton height={52} radius={theme.radius.md} width="30%" />
            <Skeleton height={52} radius={theme.radius.md} width="30%" />
            <Skeleton height={52} radius={theme.radius.md} width="30%" />
          </View>
        </View>
      </Surface>
      <Surface elevation="e1" padding="lg">
        <View style={{ gap: theme.space.md }}>
          {[0, 1, 2].map((index) => (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.md }}>
              <Skeleton width={36} height={36} radius={theme.radius.md} />
              <View style={{ flex: 1, gap: theme.space.xs }}>
                <Skeleton width="55%" height={14} />
                <Skeleton width="35%" height={10} />
              </View>
            </View>
          ))}
        </View>
      </Surface>
    </>
  );
}

function AlertSheet({ alert, onClose }: { alert: DisasterAlert | undefined; onClose: () => void }) {
  const theme = useTheme();
  if (!alert) return null;
  const colors = severityColors(theme, alert.severity);

  return (
    <BottomSheet visible onClose={onClose} title={alert.title} height="half">
      <View style={{ gap: theme.space.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm, flexWrap: 'wrap' }}>
          <View
            style={{
              paddingHorizontal: theme.space.sm,
              paddingVertical: 2,
              borderRadius: theme.radius.pill,
              backgroundColor: colors.fg,
            }}
          >
            <Text variant="micro" style={{ color: theme.color.onBrand, fontWeight: '700' }}>
              {severityLabels[alert.severity]}
            </Text>
          </View>
          <Text variant="caption" tone="secondary">{alert.hazardLabel}</Text>
          {alert.timeLabel || alert.updatedTime ? (
            <Text variant="caption" tone="tertiary">
              {alert.timeLabel ?? `${alert.updatedTime} 更新`}
            </Text>
          ) : null}
        </View>

        <View style={{ gap: theme.space.xs }}>
          <Text variant="caption" tone="tertiary">影響區域</Text>
          <Text variant="body">{alert.areas}</Text>
          {alert.effectiveTime ? (
            <>
              <Text variant="caption" tone="tertiary" style={{ marginTop: theme.space.sm }}>有效時間</Text>
              <Text variant="body">{alert.effectiveTime}</Text>
            </>
          ) : null}
        </View>

        <View
          style={{
            padding: theme.space.md,
            borderRadius: theme.radius.lg,
            borderCurve: 'continuous',
            backgroundColor: colors.soft,
            gap: theme.space.xs,
          }}
        >
          <Text variant="micro" tone="secondary" style={{ fontWeight: '700' }}>現在該做什麼</Text>
          <Text variant="bodyStrong">{alert.instruction}</Text>
        </View>

        <Text variant="body" style={{ color: theme.color.textSecondary }}>{alert.content}</Text>

        <Button
          label={alert.guideLabel}
          full
          onPress={() => {
            onClose();
            router.push('/disaster');
          }}
        />
      </View>
    </BottomSheet>
  );
}

export function DisasterModeScreen({ scenario, previewState }: DisasterModeScreenProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [sheetAlert, setSheetAlert] = useState<DisasterAlert | undefined>(undefined);
  const [intensityOpen, setIntensityOpen] = useState(false);
  const theme = useTheme();
  const { showToast } = useToast();
  const requestSirenNotice = useSirenNotice();

  const isLoading = previewState === 'loading';
  const isEmpty = previewState === 'empty';
  const isError = previewState === 'error';
  const location = `${scenario.city}${scenario.district}`;
  const alertCount = 1 + scenario.others.length;
  const openGuide = () => router.push('/disaster');

  const [sirenActive, setSirenActive] = useState(false);
  const [sirenStartedAt, setSirenStartedAt] = useState(0);
  const sirenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (sirenTimerRef.current) clearTimeout(sirenTimerRef.current);
  }, []);

  const handleTorchUnavailable = useCallback(() => {
    showToast('無法開啟閃光燈，僅保留警笛提示');
  }, [showToast]);

  const startSirenNow = useCallback(() => {
    const startedAt = Date.now();
    playSiren();
    setSirenStartedAt(startedAt);
    setSirenActive(true);
    if (sirenTimerRef.current) clearTimeout(sirenTimerRef.current);
    // 單次警笛跑完一輪 SOS 後就收起相機，避免閃光燈與相機一直佔用。
    sirenTimerRef.current = setTimeout(() => {
      sirenTimerRef.current = null;
      setSirenActive(false);
    }, SOS_ONE_SHOT_MS + 100);
    showToast('已啟動警笛');
  }, [showToast]);

  const handleSiren = useCallback(() => {
    requestSirenNotice(startSirenNow);
  }, [requestSirenNotice, startSirenNow]);

  return (
    <Screen
      scroll
      header={
        <View>
          <AppHeader
            location={location}
            onPressLocation={(current) => router.push({ pathname: '/location', params: { current } })}
            onPressSettings={() => router.push('/settings')}
          />
          <DisasterModeStrip
            severity={scenario.primary.severity}
            count={alertCount}
            updatedTime={scenario.primary.updatedTime}
            timeLabel={scenario.primary.timeLabel}
            collapsed={collapsed}
            onToggle={() => setCollapsed((value) => !value)}
          />
        </View>
      }
      footer={scenario.kind === 'sudden' ? <EmergencyBar onPressSiren={handleSiren} /> : undefined}
    >
      <SirenTorch
        active={sirenActive}
        repeat={false}
        startedAt={sirenStartedAt}
        onUnavailable={handleTorchUnavailable}
      />

      {isError ? (
        <Surface elevation="e2" padding="lg">
          <StateMessage
            variant="error"
            title="無法更新警報"
            description="已保留上一筆資料，其餘區塊照常瀏覽。"
          />
          <Button label="重試" variant="secondary" onPress={() => router.setParams({ state: 'ready' })} full />
        </Surface>
      ) : null}

      {isLoading ? <DisasterSkeleton /> : null}

      {!isLoading && isEmpty ? (
        <Surface elevation="e2" padding="lg">
          <StateMessage variant="empty" title="目前沒有災害警報" description="已恢復平時天氣資訊。" />
        </Surface>
      ) : null}

      {!isLoading && !isEmpty && !collapsed ? (
        <>
          <PrimaryAlertCard
            alert={scenario.primary}
            onPressGuide={openGuide}
            onPressAlert={() => setSheetAlert(scenario.primary)}
            onPressIntensity={scenario.primary.intensityDetail ? () => setIntensityOpen(true) : undefined}
          />

          <SectionHeader
            title="現在該做什麼"
            action={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="開啟完整防災指南"
                hitSlop={8}
                onPress={openGuide}
                style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
              >
                <Text variant="caption" tone="brand">完整指南 ›</Text>
              </Pressable>
            }
          />
          <ActionChecklist actions={scenario.actions} onPressAction={openGuide} />

          {scenario.kind === 'warning' && scenario.timeline ? (
            <>
              <SectionHeader title="風雨時程" subtitle="預估影響時段" />
              <AlertTimeline steps={scenario.timeline} severity={scenario.primary.severity} />
            </>
          ) : null}

          {scenario.kind === 'warning' && scenario.hourly.length > 0 ? (
            <>
              <SectionHeader title="逐時預報" />
              <Surface elevation="e1" padding="lg">
                <HourlyStrip
                  items={scenario.hourly}
                  sunrise={scenario.astro.sunrise}
                  sunset={scenario.astro.sunset}
                />
              </Surface>
            </>
          ) : null}

          {scenario.others.length > 0 ? (
            <>
              <SectionHeader title="其他警報" subtitle={`${scenario.others.length} 則`} />
              <OtherAlertsList alerts={scenario.others} onPressAlert={setSheetAlert} />
            </>
          ) : null}

          <SectionHeader title="目前天氣" subtitle="災時仍同步更新" />
          <WeatherSummaryRow weather={scenario.weather} />

          <ForecastDisclosure
            hourly={scenario.hourly}
            weekly={scenario.weekly}
            astro={scenario.astro}
            solarProgress={scenario.solarProgress}
            includeHourly={scenario.kind === 'sudden'}
          />
        </>
      ) : null}

      {!isLoading && !isEmpty && collapsed ? (
        <Surface elevation="e1" padding="lg">
          <View style={{ alignItems: 'center', gap: theme.space.md }}>
            <Text variant="bodyStrong">災時資訊已收起</Text>
            <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
              警報仍在生效中，點上方「災時模式」列可再次展開。
            </Text>
            <Button label="展開災時資訊" variant="secondary" onPress={() => setCollapsed(false)} />
          </View>
        </Surface>
      ) : null}

      {/* 緊急聯絡不受收合影響，任何時候都要能打到。 */}
      {!isLoading && !isEmpty && scenario.kind === 'warning' ? <EmergencyCard onPressSiren={handleSiren} /> : null}

      {__DEV__ ? (
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Badge
            label={`預覽：${scenario.label}・${previewStateLabels[previewState]}`}
            tone={scenario.primary.severity >= 3 ? 'danger' : 'warning'}
          />
          <Text variant="caption" tone="tertiary">Weather V2・資料示意，非實際觀測值</Text>
        </View>
      ) : null}

      <AlertSheet alert={sheetAlert} onClose={() => setSheetAlert(undefined)} />

      <BottomSheet
        visible={intensityOpen}
        onClose={() => setIntensityOpen(false)}
        title="所在地震度"
        height="auto"
      >
        {scenario.primary.intensityDetail ? (
          <SeismicIntensitySheet detail={scenario.primary.intensityDetail} />
        ) : null}
      </BottomSheet>
    </Screen>
  );
}
