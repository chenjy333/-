import React, { useState, useMemo } from 'react';
import { ChannelType } from './types.ts';
import { getChannelUI, PRESET_COLORS } from './constants.tsx';
import { useAuth } from './hooks/useAuth.ts';
import { useData } from './hooks/useData.ts';
import { AuthPage } from './components/AuthPage.tsx';

type PeriodType = 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';

const App: React.FC = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { channels, records, dataLoading, addChannel, updateBalance, deleteChannel, updateChannelMeta } = useData(user);

  const [activeTab, setActiveTab] = useState<'HOME' | 'STATS'>('HOME');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'CHANNEL' | 'RECORD' | 'EDIT_CHANNEL'>('CHANNEL');
  const [statsPeriod, setStatsPeriod] = useState<PeriodType>('MONTH');
  
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const selectedChannel = useMemo(() => channels.find(c => c.id === selectedChannelId), [channels, selectedChannelId]);

  const [isPrivacyMode, setIsPrivacyMode] = useState(false);

  const totalAssets = useMemo(() => channels.reduce((acc, c) => acc + c.balance, 0), [channels]);

  const maskValue = (value: string | number) => {
    if (isPrivacyMode) return '****';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formattedTotal = maskValue(totalAssets);

  const totalFontSizeClass = useMemo(() => {
    const len = formattedTotal.length;
    if (len > 18) return 'text-3xl sm:text-4xl md:text-5xl';
    if (len > 15) return 'text-4xl sm:text-5xl md:text-6xl';
    if (len > 12) return 'text-4xl sm:text-6xl md:text-7xl';
    return 'text-5xl sm:text-7xl md:text-8xl';
  }, [formattedTotal]);

  const sortedChannels = useMemo(() => {
    return [...channels].sort((a, b) => b.balance - a.balance);
  }, [channels]);

  const recentRecords = useMemo(() => {
    return records.slice(0, 5);
  }, [records]);

  const snapshots = useMemo(() => {
    if (records.length === 0) return [];
    const sortedRecords = [...records].sort((a, b) => a.timestamp - b.timestamp);
    const dailyData: any[] = [];
    const runningBalances: Record<string, number> = {};
    channels.forEach(c => runningBalances[c.id] = 0);

    let lastDate = "";
    sortedRecords.forEach(record => {
      const d = new Date(record.timestamp);
      const dateKey = d.toISOString().split('T')[0];
      runningBalances[record.channelId] = record.amount;
      const total = Object.values(runningBalances).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);
      
      if (dateKey !== lastDate) {
        dailyData.push({ date: dateKey, total, timestamp: record.timestamp, ...runningBalances });
        lastDate = dateKey;
      } else {
        dailyData[dailyData.length - 1] = { date: dateKey, total, timestamp: record.timestamp, ...runningBalances };
      }
    });
    return dailyData;
  }, [records, channels]);

  const statsBreakdown = useMemo(() => {
    if (snapshots.length === 0) return [];
    
    const getPeriodKey = (timestamp: number) => {
      const d = new Date(timestamp);
      if (statsPeriod === 'DAY') return d.toISOString().split('T')[0];
      if (statsPeriod === 'WEEK') {
        const firstDayOfYear = new Date(d.getFullYear(), 0, 1);
        const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000;
        return `${d.getFullYear()} 第${Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)}周`;
      }
      if (statsPeriod === 'MONTH') return `${d.getFullYear()}年${d.getMonth() + 1}月`;
      if (statsPeriod === 'YEAR') return `${d.getFullYear()}年度`;
      return d.toISOString().split('T')[0];
    };

    const grouped: Record<string, any> = {};
    snapshots.forEach(s => {
      const key = getPeriodKey(s.timestamp as number);
      grouped[key] = s;
    });

    const sortedKeys = Object.keys(grouped).sort();
    return sortedKeys.map((key, idx) => {
      const current = grouped[key];
      const previousKey = sortedKeys[idx - 1];
      const previous = previousKey ? grouped[previousKey] : null;
      const delta = previous ? current.total - previous.total : 0;
      return { label: key, total: current.total, delta, hasPrevious: !!previous };
    }).reverse();
  }, [snapshots, statsPeriod]);

  const handleAddChannel = async (name: string, type: ChannelType, balance: number, color: string) => {
    await addChannel(name, type, balance, color);
    setIsModalOpen(false);
  };

  const handleUpdateBalance = async (amount: number, note: string) => {
    await updateBalance(selectedChannelId, amount, note);
    setIsModalOpen(false);
  };

  const handleDeleteChannel = async (id: string) => {
    if (confirm('确认注销该账户吗？相关流水记录将保留。')) {
      await deleteChannel(id);
    }
  };

  const handleEditChannel = async (name: string, color: string) => {
    await updateChannelMeta(selectedChannelId, name, color);
    setIsModalOpen(false);
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 md:py-10 pb-36">
      <div className="ios-glass squircle p-8 md:p-12 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.04)] relative overflow-hidden min-h-[700px] border-white/40">
        
        {dataLoading && <div className="absolute top-4 right-4 text-xs font-bold text-slate-400">Syncing...</div>}

        {activeTab === 'HOME' ? (
          <div className="animate-in fade-in duration-500">
            <header className="flex justify-between items-center mb-10">
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">我的资产</h1>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsPrivacyMode(!isPrivacyMode)}
                  className={`w-9 h-9 flex items-center justify-center rounded-full transition-all border border-white/60 ${isPrivacyMode ? 'text-indigo-600 bg-white/60' : 'text-slate-400 hover:bg-white/40'}`}
                >
                  {isPrivacyMode ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  )}
                </button>
                <button 
                  onClick={() => signOut()}
                  className="w-9 h-9 flex items-center justify-center rounded-full transition-all border border-white/60 text-slate-400 hover:bg-white/40 hover:text-rose-500"
                  title="注销登录"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                </button>
              </div>
            </header>

            <div className="text-center mb-14 px-4 min-h-[110px] flex flex-col justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] mb-4">净资产总额</p>
              <div className="flex justify-center items-baseline flex-nowrap gap-2 overflow-hidden px-4">
                <span className="text-xl sm:text-2xl md:text-3xl font-light text-slate-300">¥</span>
                <h2 className={`font-black text-slate-900 tracking-tighter transition-all duration-300 ${totalFontSizeClass}`}>
                  {formattedTotal}
                </h2>
              </div>
            </div>

            <section className="mb-12">
              <div className="flex justify-between items-center mb-5 px-2">
                 <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">资金分布</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {sortedChannels.map(channel => {
                  const ui = getChannelUI(channel.type);
                  return (
                    <div key={channel.id} className="bg-white/25 p-5 group rounded-[22px] border border-white/60 hover:bg-white/45 transition-all">
                      <div className="flex items-center justify-between mb-6">
                         <div className="flex items-center gap-3.5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center p-2 text-white shadow-sm ${channel.color.startsWith('bg-') ? channel.color : ''}`}>
                              {ui.icon}
                            </div>
                            <div>
                               <p className="font-bold text-slate-800 text-sm truncate max-w-[100px] leading-tight">{channel.name}</p>
                               <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{ui.label}</p>
                            </div>
                         </div>
                         <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { setSelectedChannelId(channel.id); setModalType('EDIT_CHANNEL'); setIsModalOpen(true); }} className="p-1.5 text-slate-300 hover:text-indigo-500"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                            <button onClick={() => handleDeleteChannel(channel.id)} className="p-1.5 text-slate-300 hover:text-rose-500"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                         </div>
                      </div>
                      <div className="flex justify-between items-end">
                         <p className="text-lg font-bold text-slate-900 tracking-tight leading-none break-all pr-2">
                            <span className="text-[10px] font-normal text-slate-300 mr-0.5">¥</span>
                            {maskValue(channel.balance)}
                         </p>
                         <button 
                           onClick={() => { setSelectedChannelId(channel.id); setModalType('RECORD'); setIsModalOpen(true); }}
                           className="px-3.5 py-1.5 bg-slate-900 text-white text-[9px] font-bold rounded-full hover:scale-105 active:scale-95 transition-all whitespace-nowrap"
                         >
                           同步
                         </button>
                      </div>
                    </div>
                  )
                })}
                {channels.length === 0 && (
                  <button 
                    onClick={() => { setModalType('CHANNEL'); setIsModalOpen(true); }}
                    className="flex flex-col items-center justify-center p-10 bg-white/10 rounded-[22px] border border-dashed border-slate-300 text-slate-400 hover:bg-white/20 transition-all gap-3"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
                    <span className="text-[10px] font-bold uppercase tracking-widest">添加首个资产渠道</span>
                  </button>
                )}
              </div>
            </section>

            <section className="animate-in slide-in-from-bottom-2 duration-700 delay-200">
               <div className="flex justify-between items-center mb-5 px-2">
                 <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">最近流水记录</h3>
                 {records.length > 5 && (
                   <button onClick={() => setActiveTab('STATS')} className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest hover:underline">查看全部</button>
                 )}
               </div>
               <div className="bg-white/15 rounded-[24px] border border-white/40 overflow-hidden divide-y divide-white/20">
                  {recentRecords.length > 0 ? recentRecords.map((r) => (
                    <div key={r.id} className="p-4 flex justify-between items-center hover:bg-white/20 transition-colors">
                       <div className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[8px] font-bold text-white shadow-sm flex-shrink-0 ${r.type === 'INIT' ? 'bg-indigo-400' : 'bg-emerald-400'}`}>
                             {r.type === 'INIT' ? 'INIT' : 'SYNC'}
                          </div>
                          <div className="min-w-0">
                             <p className="text-xs font-bold text-slate-800 truncate">{r.channelName}</p>
                             <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5 tracking-tighter truncate max-w-[150px]">{r.note || '无备注'} · {new Date(r.timestamp).toLocaleString([], {month: '2-digit', day: '2-digit', hour: '2-digit', minute:'2-digit'})}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[13px] font-bold text-slate-900 leading-none">¥{maskValue(r.amount)}</p>
                          <p className="text-[8px] font-bold text-slate-300 uppercase mt-1">当前余额</p>
                       </div>
                    </div>
                  )) : (
                    <div className="p-10 text-center">
                       <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">暂无历史变动记录</p>
                    </div>
                  )}
               </div>
            </section>
          </div>
        ) : (
          <div className="animate-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
            <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-1">流水分析</h1>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.3em]">资产动态记录中心</p>
              </div>
              <div className="bg-white/20 p-1 rounded-full flex gap-0.5 border border-white/40 shadow-sm">
                 {(['DAY', 'WEEK', 'MONTH', 'YEAR'] as PeriodType[]).map(p => (
                   <button 
                     key={p} 
                     onClick={() => setStatsPeriod(p)}
                     className={`px-4 py-1.5 rounded-full text-[9px] font-bold transition-all ${statsPeriod === p ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                   >
                     {p === 'DAY' ? '按日' : p === 'WEEK' ? '按周' : p === 'MONTH' ? '按月' : '按年'}
                   </button>
                 ))}
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
              <div className="space-y-4 flex flex-col">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-2">资产阶段结余</h3>
                <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-2">
                  {statsBreakdown.length > 0 ? statsBreakdown.map((item, idx) => (
                    <div key={idx} className="bg-white/30 p-5 rounded-[20px] border border-white/60 flex justify-between items-center transition-all hover:bg-white/50">
                      <div className="min-w-0 pr-2">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
                        <p className="text-base font-bold text-slate-800 break-all">¥{maskValue(item.total)}</p>
                      </div>
                      <div className="text-right whitespace-nowrap">
                        {item.hasPrevious ? (
                          <div className={`flex flex-col items-end gap-0.5 font-bold ${item.delta >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            <span className="text-sm">{item.delta >= 0 ? '+' : ''}{maskValue(item.delta)}</span>
                            <span className="text-[8px] uppercase tracking-tighter opacity-60">盈亏</span>
                          </div>
                        ) : (
                          <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">初始</span>
                        )}
                      </div>
                    </div>
                  )) : (
                    <div className="py-20 text-center opacity-30 italic text-[10px] font-bold">尚无统计数据</div>
                  )}
                </div>
              </div>

              <div className="space-y-4 flex flex-col">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-2">历史记录全表</h3>
                <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-2">
                  {records.length > 0 ? records.map((r) => (
                    <div key={r.id} className="bg-white/15 p-5 rounded-[20px] border border-white/40 flex justify-between items-center group transition-all hover:bg-white/30">
                      <div className="flex items-center gap-4 min-w-0">
                         <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0 ${r.type === 'INIT' ? 'bg-indigo-300' : 'bg-emerald-300'}`}>
                            {r.type === 'INIT' ? 'I' : 'U'}
                         </div>
                         <div className="min-w-0">
                           <p className="text-xs font-bold text-slate-800 truncate">{r.channelName}</p>
                           <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 leading-none">
                              {r.note || '无备注'} · {new Date(r.timestamp).toLocaleString()}
                           </p>
                         </div>
                      </div>
                      <p className="text-[13px] font-bold text-slate-900 tracking-tight whitespace-nowrap pl-2">¥{maskValue(r.amount)}</p>
                    </div>
                  )) : (
                    <p className="text-center py-10 text-[9px] font-bold text-slate-300 uppercase tracking-widest">无流水</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40 px-8 py-3 bg-white/50 backdrop-blur-2xl rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.08)] border border-white/60 flex gap-12 items-center">
         <button onClick={() => setActiveTab('HOME')} className={`transition-all duration-300 ${activeTab === 'HOME' ? 'text-indigo-600 scale-110' : 'text-slate-300 hover:text-slate-500'}`}><svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg></button>
         <button 
          onClick={() => { setModalType('CHANNEL'); setIsModalOpen(true); }} 
          className="w-14 h-14 rounded-full bg-slate-900 text-white shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all -translate-y-1.5 border-none"
         >
           <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
         </button>
         <button onClick={() => setActiveTab('STATS')} className={`transition-all duration-300 ${activeTab === 'STATS' ? 'text-indigo-600 scale-110' : 'text-slate-300 hover:text-slate-500'}`}><svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg></button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/10 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-white rounded-[32px] w-full max-w-lg max-h-[92vh] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border border-white/60 overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-slate-50">
               <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                 {modalType === 'CHANNEL' ? '开启新资产' : modalType === 'EDIT_CHANNEL' ? '修改设置' : '校准余额'}
               </h2>
               <button onClick={() => setIsModalOpen(false)} className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-slate-900 transition-all rounded-full border border-slate-100">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>
               </button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              {modalType === 'CHANNEL' ? (
                <ChannelForm onSubmit={handleAddChannel} />
              ) : modalType === 'EDIT_CHANNEL' && selectedChannel ? (
                <EditChannelForm 
                  initialName={selectedChannel.name}
                  initialColor={selectedChannel.color}
                  onSubmit={handleEditChannel}
                />
              ) : (
                <RecordForm 
                  initialAmount={channels.find(c => c.id === selectedChannelId)?.balance || 0} 
                  onSubmit={handleUpdateBalance} 
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ColorPicker: React.FC<{ selected: string, onSelect: (color: string) => void }> = ({ selected, onSelect }) => {
  return (
    <div className="flex flex-wrap gap-2 py-4">
      {PRESET_COLORS.map(color => (
        <button key={color} type="button" onClick={() => onSelect(color)} className={`w-8 h-8 rounded-full border-[2.5px] transition-all ${color} ${selected === color ? 'border-white ring-2 ring-indigo-400 scale-110' : 'border-transparent opacity-60'}`} />
      ))}
    </div>
  );
};

const ChannelForm: React.FC<{ onSubmit: (name: string, type: ChannelType, balance: number, color: string) => void }> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<ChannelType>(ChannelType.BANK);
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  
  // Update React.useEffect to use imports properly or standard React hooks
  React.useEffect(() => { setColor(getChannelUI(type).color); }, [type]);
  
  return (
    <form onSubmit={e => { e.preventDefault(); if(name && balance) onSubmit(name, type, parseFloat(balance), color); }} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <input autoFocus type="text" value={name} onChange={e => setName(e.target.value)} placeholder="账户名 (如: 招行卡)" className="bg-slate-50 px-5 py-3 rounded-2xl outline-none font-bold text-sm border border-slate-100 focus:border-indigo-400 transition-colors"/>
        <input type="number" step="0.01" value={balance} onChange={e => setBalance(e.target.value)} placeholder="初始余额" className="bg-slate-50 px-5 py-3 rounded-2xl outline-none font-bold text-sm border border-slate-100 focus:border-indigo-400 transition-colors"/>
      </div>
      <div className="grid grid-cols-3 gap-2">
         {Object.values(ChannelType).map(t => (
           <button key={t} type="button" onClick={() => setType(t as ChannelType)} className={`py-3 text-[10px] font-bold rounded-xl border transition-all ${type === t ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100'}`}>
             {getChannelUI(t as ChannelType).label}
           </button>
         ))}
      </div>
      <ColorPicker selected={color} onSelect={setColor} />
      <button type="submit" className="w-full py-4 rounded-2xl bg-slate-900 text-white font-bold uppercase tracking-widest text-[10px] active:scale-95 transition-all">创建资产</button>
    </form>
  );
};

const EditChannelForm: React.FC<{ initialName: string, initialColor: string, onSubmit: (name: string, color: string) => void }> = ({ initialName, initialColor, onSubmit }) => {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);
  return (
    <form onSubmit={e => { e.preventDefault(); if(name) onSubmit(name, color); }} className="space-y-6">
      <input autoFocus type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-slate-50 px-5 py-4 rounded-2xl outline-none font-bold text-sm border border-slate-100 focus:border-indigo-400 transition-colors"/>
      <ColorPicker selected={color} onSelect={setColor} />
      <button type="submit" className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold uppercase tracking-widest text-[10px] active:scale-95 transition-all">确认保存</button>
    </form>
  );
};

const RecordForm: React.FC<{ initialAmount: number, onSubmit: (amount: number, note: string) => void }> = ({ initialAmount, onSubmit }) => {
  const [amount, setAmount] = useState(initialAmount.toString());
  const [note, setNote] = useState('');
  return (
    <form onSubmit={e => { e.preventDefault(); if(amount) onSubmit(parseFloat(amount), note); }} className="space-y-8 text-center">
      <div className="space-y-3">
         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">设置最新余额</p>
         <input autoFocus type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-50 px-5 py-8 rounded-3xl outline-none font-black text-5xl text-slate-900 text-center tracking-tighter shadow-inner border border-slate-100 focus:border-indigo-300 transition-colors"/>
      </div>
      <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="添加备注 (如: 工资入账)" className="w-full bg-slate-50 px-5 py-4 rounded-2xl outline-none font-bold text-sm border border-slate-100 focus:border-indigo-400 transition-colors"/>
      <button type="submit" className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-bold uppercase tracking-widest text-[10px] active:scale-95 transition-all">同步变动</button>
    </form>
  );
};

export default App;
