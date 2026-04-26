import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

type Mode = 'signin' | 'signup';

export const AuthPage: React.FC = () => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
        setSuccess('注册成功！请查收验证邮件后再登录（若未收到，请检查垃圾箱）。');
        setMode('signin');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '操作失败，请重试';
      if (msg.includes('Invalid login credentials')) {
        setError('邮箱或密码错误，请重试');
      } else if (msg.includes('User already registered')) {
        setError('该邮箱已注册，请直接登录');
      } else if (msg.includes('Password should be')) {
        setError('密码至少需要 6 位');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {/* 背景装饰光晕 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-spatial" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-spatial" style={{ animationDelay: '4s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-violet-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo 区域 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-slate-900 shadow-2xl mb-5">
            <span className="text-3xl">💰</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">WealthTrack Pro</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em] mt-2">个人资产管理中心</p>
        </div>

        {/* 表单卡片 */}
        <div className="ios-glass squircle p-8 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.08)]">
          {/* 模式切换 Tab */}
          <div className="flex bg-slate-100/80 rounded-2xl p-1 mb-8">
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-[11px] font-bold rounded-xl transition-all ${mode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              登录
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); setSuccess(''); }}
              className={`flex-1 py-2.5 text-[11px] font-bold rounded-xl transition-all ${mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 邮箱 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">邮箱</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                autoFocus
                className="w-full bg-white/60 border border-white/80 px-5 py-3.5 rounded-2xl outline-none font-semibold text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-400 focus:bg-white transition-all"
              />
            </div>

            {/* 密码 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">密码</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? '至少 6 位' : '••••••••'}
                required
                minLength={6}
                className="w-full bg-white/60 border border-white/80 px-5 py-3.5 rounded-2xl outline-none font-semibold text-sm text-slate-800 placeholder:text-slate-300 focus:border-indigo-400 focus:bg-white transition-all"
              />
            </div>

            {/* 错误/成功提示 */}
            {error && (
              <div className="bg-rose-50 border border-rose-100 text-rose-600 text-[11px] font-bold px-4 py-3 rounded-xl flex items-center gap-2">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                {error}
              </div>
            )}
            {success && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 text-[11px] font-bold px-4 py-3 rounded-xl flex items-center gap-2">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                {success}
              </div>
            )}

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-2 rounded-2xl bg-slate-900 text-white font-bold text-[11px] uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  处理中...
                </>
              ) : (
                mode === 'signin' ? '登录账户' : '创建账户'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-8">
          数据安全存储于 Supabase · 仅您可见
        </p>
      </div>
    </div>
  );
};
