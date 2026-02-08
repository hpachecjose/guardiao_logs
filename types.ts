
export enum IntegrityStatus {
  UNMODIFIED = 'INTEGRO',
  MODIFIED = 'ADULTERADO',
  NEW = 'NOVO',
  NOT_CHECKED = 'NÃO VERIFICADO'
}

export interface LogFileEntry {
  id: string;
  name: string;
  path: string;
  lastHash: string;
  lastChecked: number;
  status: IntegrityStatus;
  size: number;
}

export interface VerificationResult {
  fileName: string;
  status: IntegrityStatus;
  currentHash: string;
  storedHash?: string;
}
