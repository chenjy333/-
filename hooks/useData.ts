import { useState, useEffect, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { AssetChannel, AssetRecord, ChannelType } from '../types';

export interface DataHook {
  channels: AssetChannel[];
  records: AssetRecord[];
  dataLoading: boolean;
  addChannel: (name: string, type: ChannelType, balance: number, color: string) => Promise<void>;
  updateBalance: (channelId: string, newBalance: number, note: string) => Promise<void>;
  deleteChannel: (id: string) => Promise<void>;
  updateChannelMeta: (id: string, name: string, color: string) => Promise<void>;
}

export function useData(user: User | null): DataHook {
  const [channels, setChannels] = useState<AssetChannel[]>([]);
  const [records, setRecords] = useState<AssetRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) {
      setChannels([]);
      setRecords([]);
      return;
    }

    setDataLoading(true);
    try {
      const [{ data: chData, error: chErr }, { data: recData, error: recErr }] = await Promise.all([
        supabase
          .from('asset_channels')
          .select('*')
          .order('created_at', { ascending: true }),
        supabase
          .from('asset_records')
          .select('*')
          .order('timestamp', { ascending: false }),
      ]);

      if (chErr) throw chErr;
      if (recErr) throw recErr;

      if (chData) {
        setChannels(chData.map(row => ({
          id: row.id as string,
          name: row.name as string,
          type: row.type as ChannelType,
          balance: parseFloat(row.balance),
          color: row.color as string,
          createdAt: new Date(row.created_at as string).getTime(),
        })));
      }

      if (recData) {
        setRecords(recData.map(row => ({
          id: row.id as string,
          channelId: row.channel_id as string,
          channelName: row.channel_name as string,
          amount: parseFloat(row.amount),
          type: row.type as 'INIT' | 'UPDATE',
          timestamp: row.timestamp as number,
          note: row.note as string | undefined,
        })));
      }
    } catch (err) {
      console.error('数据加载失败:', err);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addChannel = async (name: string, type: ChannelType, balance: number, color: string) => {
    if (!user) return;

    const { data: channelData, error: channelError } = await supabase
      .from('asset_channels')
      .insert({ user_id: user.id, name, type, balance, color })
      .select()
      .single();

    if (channelError) throw channelError;

    const { error: recordError } = await supabase.from('asset_records').insert({
      user_id: user.id,
      channel_id: channelData.id,
      channel_name: name,
      amount: balance,
      type: 'INIT',
      timestamp: Date.now(),
      note: '账户初始化',
    });

    if (recordError) throw recordError;
    await fetchData();
  };

  const updateBalance = async (channelId: string, newBalance: number, note: string) => {
    if (!user) return;

    const channel = channels.find(c => c.id === channelId);
    if (!channel) return;

    const delta = newBalance - channel.balance;

    const { error: updateError } = await supabase
      .from('asset_channels')
      .update({ balance: newBalance })
      .eq('id', channelId)
      .eq('user_id', user.id);

    if (updateError) throw updateError;

    const { error: recordError } = await supabase.from('asset_records').insert({
      user_id: user.id,
      channel_id: channelId,
      channel_name: channel.name,
      amount: newBalance,
      type: 'UPDATE',
      timestamp: Date.now(),
      note: note || (delta >= 0 ? '余额增加' : '余额减少'),
    });

    if (recordError) throw recordError;
    await fetchData();
  };

  const deleteChannel = async (id: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('asset_channels')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    await fetchData();
  };

  const updateChannelMeta = async (id: string, name: string, color: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('asset_channels')
      .update({ name, color })
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) throw error;
    await fetchData();
  };

  return { channels, records, dataLoading, addChannel, updateBalance, deleteChannel, updateChannelMeta };
}
