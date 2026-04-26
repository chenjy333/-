
export enum ChannelType {
  BANK = 'Bank',
  ALIPAY = 'Alipay',
  WECHAT = 'WeChat',
  CASH = 'Cash',
  INVESTMENT = 'Investment',
  OTHER = 'Other'
}

export interface AssetChannel {
  id: string;
  name: string;
  type: ChannelType;
  balance: number;
  color: string;
  createdAt: number;
}

export interface AssetRecord {
  id: string;
  channelId: string;
  channelName: string;
  amount: number; // The new balance or adjustment
  type: 'UPDATE' | 'INIT';
  timestamp: number;
  note?: string;
}

export interface DailySnapshot {
  date: string;
  total: number;
  [key: string]: number | string; // For dynamic channel breakdowns in charts
}
