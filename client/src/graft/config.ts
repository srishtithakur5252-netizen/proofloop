import {
  GraftConfig,
  ProofLoopService,
  ProofMetricsSummary,
  ServiceHealth,
} from '@graft/npm-proofloop-service';

export { GraftConfig, ProofLoopService };
export type { ProofMetricsSummary, ServiceHealth };

const configuredHost = import.meta.env.VITE_GRAFT_HOST as string | undefined;
const isLocalDevBrowser =
  typeof window !== 'undefined' &&
  import.meta.env.MODE !== 'test' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const activeHost = configuredHost ?? (isLocalDevBrowser ? 'ws://localhost:8090/ws' : '');

if (activeHost) {
  GraftConfig.host = activeHost;
  GraftConfig.stateless = true;
}

export function isGraftTransportEnabled(): boolean {
  return Boolean(activeHost) && import.meta.env.MODE !== 'test';
}
