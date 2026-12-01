import { router, useLocalSearchParams } from 'expo-router';
import { MetricDetailSheet, type MetricKind } from '@/features/weather/metric-detail-sheet';
import { weatherScenarios } from '@/features/weather/fixtures';

/** S3 指標詳情：空氣品質、體感溫度、相對濕度、平均風速共用同一個抽屜。 */
export default function MetricScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const scenario = weatherScenarios.standard;
  const kind: MetricKind = params.kind === 'aqi' || params.kind === 'feelsLike' || params.kind === 'humidity' || params.kind === 'wind'
    ? params.kind
    : 'aqi';
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <MetricDetailSheet
      kind={kind}
      city={scenario.city}
      district={scenario.district}
      observedTime={scenario.observedTime}
      weather={scenario.weather}
      aqi={scenario.aqi}
      onClose={close}
    />
  );
}
