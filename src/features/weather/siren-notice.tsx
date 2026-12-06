import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { Button, BottomSheet, Text } from '@/ui';
import { acceptSirenNotice, hasAcceptedSirenNotice, resetSirenNotice } from '@/lib/siren-notice';

/** 按下「同意遵守規範」前必須等待的秒數。 */
const HOLD_SECONDS = 10;

const USAGE_ITEMS = [
  '被跟蹤、騷擾或需要引起周圍注意',
  '遭遇人身威脅，需要提醒他人或讓對方退卻',
  '受傷、迷路或需要旁人協助',
  '獨居時突發不適，無法順利撥號',
];

const REMINDER_PARAGRAPHS = [
  '警笛音效可能造成周遭人員驚嚇或不適，請於必要時使用。若身處災害受困環境，請依現場狀況評估使用時機，並留意手機電量。',
  '警笛僅用於引起注意及傳達求救意圖，不會自動聯繫警方、消防或救護單位。',
];

/** Remix Icon 的 alert-fill 警告圖示（24 viewBox）。 */
const WARNING_ICON_PATH =
  'M12.8659 3.00017L22.3922 19.5002C22.6684 19.9785 22.5045 20.5901 22.0262 20.8662C21.8742 20.954 21.7017 21.0002 21.5262 21.0002H2.47363C1.92135 21.0002 1.47363 20.5525 1.47363 20.0002C1.47363 19.8246 1.51984 19.6522 1.60761 19.5002L11.1339 3.00017C11.41 2.52187 12.0216 2.358 12.4999 2.63414C12.6519 2.72191 12.7782 2.84815 12.8659 3.00017ZM10.9999 16.0002V18.0002H12.9999V16.0002H10.9999ZM10.9999 9.00017V14.0002H12.9999V9.00017H10.9999Z';

function SirenNoticeTitle() {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space.sm }}>
      <Svg width={24} height={24} viewBox="0 0 24 24" accessible={false}>
        <Path d={WARNING_ICON_PATH} fill={theme.color.warning} />
      </Svg>
      <Text variant="h3" numberOfLines={2} style={{ flexShrink: 1, fontWeight: '700' }}>
        緊急警笛使用前說明
      </Text>
    </View>
  );
}

type SirenNoticeRequest = (action: () => void) => void;

interface SirenNoticeContextValue {
  request: SirenNoticeRequest;
  /** 開發測試用：重新要求下次顯示注意事項。 */
  reset: () => void;
}

const SirenNoticeContext = createContext<SirenNoticeContextValue | null>(null);

function useSirenNoticeContext(): SirenNoticeContextValue {
  const value = useContext(SirenNoticeContext);
  if (!value) throw new Error('useSirenNotice 必須在 SirenNoticeProvider 內使用');
  return value;
}

/** 要求執行警笛動作；首次使用時會先跳出注意事項確認視窗。 */
export function useSirenNotice(): SirenNoticeRequest {
  return useSirenNoticeContext().request;
}

/** 開發測試用：清除「已同意」狀態，讓注意事項視窗再次出現。 */
export function useSirenNoticeReset(): () => void {
  return useSirenNoticeContext().reset;
}

interface SirenNoticeSheetProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function SirenNoticeSheet({ visible, onConfirm, onCancel }: SirenNoticeSheetProps) {
  const theme = useTheme();
  const [page, setPage] = useState<0 | 1>(0);
  const [remaining, setRemaining] = useState(HOLD_SECONDS);

  // 關閉後回到第一頁，下次開啟時從頭閱讀。
  useEffect(() => {
    if (!visible) setPage(0);
  }, [visible]);

  // 每次開啟或換頁都重新倒數 10 秒，按鈕倒數結束前不可點按。
  useEffect(() => {
    if (!visible) return;
    setRemaining(HOLD_SECONDS);
    const deadline = Date.now() + HOLD_SECONDS * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) clearInterval(timer);
    }, 200);
    return () => clearInterval(timer);
  }, [visible, page]);

  const ready = remaining === 0;
  const isLastPage = page === 1;

  const handleNext = () => {
    setRemaining(HOLD_SECONDS);
    setPage(1);
    AccessibilityInfo.announceForAccessibility('第 2 頁，使用提醒');
  };

  const hint = ready
    ? isLastPage
      ? '已可確認，按下後將立即啟動警笛。'
      : '已閱讀完畢，可以前往下一頁。'
    : isLastPage
      ? `請詳閱使用提醒，${remaining} 秒後才能按下「同意遵守規範」。`
      : `請詳閱注意事項，${remaining} 秒後才能前往下一頁。`;

  return (
    <BottomSheet
      visible={visible}
      onClose={onCancel}
      title={<SirenNoticeTitle />}
      scrollKey={page}
    >
      {page === 0 ? (
        <>
          <Text variant="body">
            緊急警笛是一項輔助求助工具，啟動後會以國際摩斯碼「SOS」的規律發出「三短、三長、三短」警示音。並會搭配閃光燈及震動同步作用，直到你手動停止。
          </Text>

          <Text variant="bodyStrong" style={{ fontWeight: '700' }}>
            適用情境
          </Text>

          <View style={{ gap: theme.space.sm }}>
            {USAGE_ITEMS.map((item) => (
              <View key={item} style={{ flexDirection: 'row', gap: theme.space.sm }}>
                <Text variant="body" tone="secondary">·</Text>
                <Text variant="body" style={{ flex: 1 }}>{item}</Text>
              </View>
            ))}
          </View>

          <Text variant="body" tone="warning">
            提醒：如遇到挾持、入室竊盜或家暴在場時，此時啟動警笛可能會激怒對方。請務必在使用時，勾選「靜默求救」模式，關閉警示音。
          </Text>
        </>
      ) : (
        <>
          <Text variant="bodyStrong" style={{ fontWeight: '700' }}>
            使用提醒
          </Text>

          {REMINDER_PARAGRAPHS.map((paragraph) => (
            <Text key={paragraph} variant="body">{paragraph}</Text>
          ))}
        </>
      )}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: theme.space.md,
        }}
      >
        <Text variant="caption" tone={ready ? 'success' : 'tertiary'} style={{ flex: 1 }}>
          {hint}
        </Text>
        <Text variant="caption" tone="tertiary">第 {page + 1}／2 頁</Text>
      </View>

      <Button
        label={isLastPage ? '同意遵守規範' : '已閱讀，下一頁'}
        onPress={isLastPage ? onConfirm : handleNext}
        disabled={!ready}
        full
      />
    </BottomSheet>
  );
}

/**
 * 全 App 共用的警笛注意事項：
 * 首次使用（或尚未確認）時先顯示確認視窗，確認後寫入儲存空間，之後不再顯示。
 */
export function SirenNoticeProvider({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const pendingRef = useRef<(() => void) | null>(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    void hasAcceptedSirenNotice().then((value) => {
      if (mounted) setAccepted(value);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const request = useCallback<SirenNoticeRequest>((action) => {
    if (accepted === true) {
      action();
      return;
    }
    if (loadingRef.current) return;

    if (accepted === false) {
      pendingRef.current = action;
      setVisible(true);
      return;
    }

    // 尚未讀取完儲存狀態：先確認一次，避免已同意過的使用者又被要求確認。
    loadingRef.current = true;
    void hasAcceptedSirenNotice()
      .then((value) => {
        setAccepted(value);
        if (value) {
          action();
          return;
        }
        pendingRef.current = action;
        setVisible(true);
      })
      .finally(() => {
        loadingRef.current = false;
      });
  }, [accepted]);

  const confirm = useCallback(() => {
    const action = pendingRef.current;
    pendingRef.current = null;
    setVisible(false);
    setAccepted(true);
    void acceptSirenNotice();
    action?.();
  }, []);

  const cancel = useCallback(() => {
    pendingRef.current = null;
    setVisible(false);
  }, []);

  const reset = useCallback(() => {
    pendingRef.current = null;
    loadingRef.current = false;
    setVisible(false);
    setAccepted(false);
    void resetSirenNotice();
  }, []);

  const value = useMemo(() => ({ request, reset }), [request, reset]);

  return (
    <SirenNoticeContext.Provider value={value}>
      {children}
      <SirenNoticeSheet visible={visible} onConfirm={confirm} onCancel={cancel} />
    </SirenNoticeContext.Provider>
  );
}
