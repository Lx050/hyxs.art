import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import bgImage from '@/assets/2661-580.webp';
import sectionIcon from '@/assets/I2661-552-8899-30891.svg';
import submitIcon from '@/assets/I2647-272;8899-1186.svg';
import clearIcon from '@/assets/I2647-276;2568-128.svg';
import { RestorationLayout, ActionButtons } from '@/components/restoration';
import { restorationService } from '@/lib/api';
import { getErrorMessage } from '@/lib/errorMessages';

const PAPER_INFO = {
  title: 'CalliPaint: Integrating Calligraphy into Diffusion-Based Landscape Painting Generation',
  authors: '张子越团队',
  model: 'CalliPaint',
  endpoint: 'http://127.0.0.1:5010/generate-callipaint',
  input: '诗文字符 + 四组提示词',
  output: '融入书法字的山水画（PNG）',
  abstract: '将书法文字自然融入山水画布局，通过 Diffusion 模型同时控制笔墨风格与文字排版，生成诗画合一的传统国画作品。',
};

const inputClass = 'w-full px-3 py-2 text-sm rounded-lg bg-white/60 border border-huayun-brown/20 text-huayun-brown placeholder-huayun-brown/40 focus:outline-none focus:border-huayun-brown/50 focus:bg-white/80 transition-all resize-none';

export default function CalliPaintGeneration() {
  useDocumentTitle('书画融合生成');

  const [texts, setTexts] = React.useState('');
  const [fullPrompt, setFullPrompt] = React.useState('');
  const [elementPrompt, setElementPrompt] = React.useState('');
  const [moodPrompt, setMoodPrompt] = React.useState('');
  const [stylePrompt, setStylePrompt] = React.useState('');

  const [isLoading, setIsLoading] = React.useState(false);
  const [resultUrl, setResultUrl] = React.useState<string | null>(null);
  const [showPaperInfo, setShowPaperInfo] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pollingProgress, setPollingProgress] = React.useState(0);
  const [statusMessageIndex, setStatusMessageIndex] = React.useState(0);

  const pollingTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollingAbortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => () => { pollingTimeoutRef.current && clearTimeout(pollingTimeoutRef.current); pollingAbortRef.current?.abort(); }, []);
  React.useEffect(() => {
    if (isLoading) {
      const iv = setInterval(() => setStatusMessageIndex(p => (p + 1) % 4), 4000);
      return () => clearInterval(iv);
    } else setStatusMessageIndex(0);
  }, [isLoading]);

  const handleSubmit = async () => {
    if (!texts.trim()) { toast.error('请输入诗文文字'); return; }
    if (!fullPrompt.trim()) { toast.error('请填写全景描述'); return; }
    setIsLoading(true);
    setResultUrl(null);
    setError(null);
    setPollingProgress(0);
    try {
      const response = await restorationService.submitCalliPaint(texts, fullPrompt, elementPrompt, moodPrompt, stylePrompt);
      if (response.success && response.data) {
        toast.info('任务已提交，正在生成中...');
        pollResult(response.data.id);
      } else {
        setIsLoading(false);
        const msg = getErrorMessage(response.error);
        setError(msg); toast.error(msg);
      }
    } catch {
      setIsLoading(false);
      const msg = '网络连接失败，请检查AI服务是否正常运行';
      setError(msg); toast.error(msg);
    }
  };

  const pollResult = (id: string) => {
    pollingAbortRef.current = new AbortController();
    let attempts = 0;
    const poll = async () => {
      attempts++;
      setPollingProgress(Math.min((attempts / 150) * 100, 95));
      try {
        const res = await restorationService.getRestorationStatus(id, pollingAbortRef.current?.signal);
        if (res.success && res.data) {
          if (res.data.status === 'completed' && res.data.resultUrls.length > 0) {
            setResultUrl(res.data.resultUrls[0]);
            setIsLoading(false); setPollingProgress(100);
            toast.success('书画生成完成！'); return;
          } else if (res.data.status === 'failed') {
            setIsLoading(false);
            const msg = getErrorMessage(res.data.errorMessage || '生成失败');
            setError(msg); toast.error(msg); return;
          }
        }
        if (attempts >= 150) { setIsLoading(false); setError('处理超时，请重试'); return; }
        pollingTimeoutRef.current = setTimeout(poll, 2000);
      } catch { setIsLoading(false); setError('获取状态失败'); }
    };
    poll();
  };

  const handleClear = () => {
    setTexts(''); setFullPrompt(''); setElementPrompt(''); setMoodPrompt(''); setStylePrompt('');
    setResultUrl(null); setError(null); setPollingProgress(0);
  };

  const panelStyle: React.CSSProperties = {
    height: '100%', overflowY: 'auto',
    background: 'linear-gradient(135deg,rgba(232,227,209,0.2),rgba(255,255,255,0.15) 50%,rgba(212,167,106,0.06))',
    backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(232,227,209,0.25)',
    boxShadow: '0 4px 24px rgba(127,50,34,0.06)',
  };

  return (
    <RestorationLayout
      backgroundImage={bgImage}
      leftPanel={
        <motion.div className="w-full rounded-[16px] p-4 sm:p-6 relative overflow-hidden" style={panelStyle}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-5">
            <img src={sectionIcon} alt="" className="w-6 h-6 opacity-80" />
            <span className="text-huayun-brown/80 text-[15px] font-medium" style={{ fontFamily: "'LXGW WenKai', serif" }}>诗文文字</span>
          </div>

          <div className="mb-2">
            <div className="text-huayun-brown/70 text-xs mb-1 font-medium">诗文文字 <span className="text-huayun-brown/40">（将作为书法字嵌入画面）</span></div>
            <input type="text" value={texts} onChange={e => setTexts(e.target.value)}
              placeholder="如：独坐幽篁里" maxLength={20}
              className="w-full px-3 py-2 text-sm rounded-lg bg-white/60 border border-huayun-brown/20 text-huayun-brown placeholder-huayun-brown/40 focus:outline-none focus:border-huayun-brown/50 transition-all" />
            <div className="text-right text-xs text-huayun-brown/40 mt-0.5">{texts.length}/20</div>
          </div>

          <div className="space-y-3 mt-4">
            {[
              { label: '全景描述', value: fullPrompt, set: setFullPrompt, placeholder: '对整幅画面的整体描述，如：远山含黛，近水如烟，一叶扁舟泊于溪畔...' },
              { label: '物象描述', value: elementPrompt, set: setElementPrompt, placeholder: '画中具体物象，如：松树、溪流、远山...' },
              { label: '氛围描述', value: moodPrompt, set: setMoodPrompt, placeholder: '画面氛围，如：宁静、空灵、苍茫...' },
              { label: '画风描述', value: stylePrompt, set: setStylePrompt, placeholder: '绘画风格，如：水墨写意、工笔细腻...' },
            ].map(({ label, value, set, placeholder }) => (
              <div key={label}>
                <div className="text-huayun-brown/70 text-xs mb-1 font-medium">{label}</div>
                <textarea rows={2} value={value} onChange={e => set(e.target.value)} placeholder={placeholder} className={inputClass} />
              </div>
            ))}
          </div>
        </motion.div>
      }
      rightPanel={
        <motion.div className="w-full rounded-[16px] p-4 sm:p-6 lg:p-8 relative overflow-hidden" style={panelStyle}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center gap-2.5 mb-4">
            <img src={sectionIcon} alt="" className="w-7 h-7 opacity-80" />
            <span className="text-huayun-brown/80 text-[17px] font-medium" style={{ fontFamily: "'LXGW WenKai', serif" }}>书画融合生成</span>
          </div>
          <div className="text-huayun-brown/60 text-sm leading-relaxed mb-6" style={{ fontFamily: "'LXGW WenKai', serif" }}>
            将书法文字自然融入山水画构图，生成诗画合一的传统国画作品。<br />
            文字将被自动布局在画面合适位置，与意境浑然一体。
          </div>

          <div className="border-t border-huayun-brown/10 pt-4">
            <button type="button" className="w-full flex items-center justify-between bg-transparent border-none p-0 cursor-pointer"
              onClick={() => setShowPaperInfo(!showPaperInfo)}>
              <span className="text-huayun-brown text-[16px] font-medium" style={{ fontFamily: "'LXGW WenKai', serif" }}>论文与模型信息</span>
              <motion.span animate={{ rotate: showPaperInfo ? 90 : 0 }} transition={{ type: 'spring', bounce: 0.4 }}>
                <svg className="w-5 h-5 text-huayun-brown" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.span>
            </button>
            <AnimatePresence>
              {showPaperInfo && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                  <div className="mt-3 p-3 bg-huayun-beige/30 rounded-lg">
                    <div className="text-huayun-brown font-bold text-sm mb-2">{PAPER_INFO.title}</div>
                    <div className="text-huayun-brown/70 text-xs mb-3">{PAPER_INFO.abstract}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[['模型名称', PAPER_INFO.model], ['API端点', '内部服务接口'], ['输入格式', PAPER_INFO.input], ['输出格式', PAPER_INFO.output]].map(([k, v]) => (
                        <div key={k} className="bg-white/50 p-2 rounded">
                          <div className="text-huayun-brown/60 font-medium">{k}</div>
                          <div className="text-huayun-brown text-[10px] break-all">{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      }
      resultsSection={
        <AnimatePresence>
          {isLoading && (
            <motion.div className="mt-4 flex flex-col items-center"
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <div className="rounded-[16px] p-5 sm:p-8 w-full max-w-2xl" style={{
                background: 'linear-gradient(135deg,rgba(255,255,255,0.8),rgba(232,227,209,0.4))',
                backdropFilter: 'blur(16px)', border: '1px solid rgba(232,227,209,0.3)',
              }}>
                <div className="flex flex-col items-center gap-4">
                  <motion.svg className="w-16 h-16" viewBox="0 0 100 100" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(212,167,106,0.4)" strokeWidth="2" strokeDasharray="60 100" />
                  </motion.svg>
                  <div className="text-huayun-brown font-medium flex items-center gap-1">
                    书画合一生成中
                    {[0,1,2].map(i => <motion.span key={i} animate={{ opacity: [0,1,0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i*0.3 }}>.</motion.span>)}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div key={statusMessageIndex} className="text-huayun-brown/60 text-sm"
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                      {['排布文字位置...','构建画面层次...','渲染墨迹效果...','融合书法与山水...'][statusMessageIndex]}
                    </motion.div>
                  </AnimatePresence>
                  {pollingProgress > 0 && (
                    <div className="w-full h-2 bg-huayun-brown/10 rounded-full overflow-hidden">
                      <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(to right,rgba(212,167,106,0.6),rgba(212,167,106,0.8))' }}
                        initial={{ width: 0 }} animate={{ width: `${pollingProgress}%` }} transition={{ duration: 0.5 }} />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
          {error && !isLoading && (
            <motion.div className="mt-4" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <div className="rounded-[16px] p-6 text-center" style={{
                background: 'linear-gradient(135deg,rgba(254,202,202,0.5),rgba(255,255,255,0.6))',
                border: '1px solid rgba(239,68,68,0.2)',
              }}>
                <div className="text-red-700 font-medium mb-1">生成失败</div>
                <div className="text-red-600 text-sm mb-3">{error}</div>
                <button onClick={() => { setError(null); handleSubmit(); }}
                  className="px-5 py-2 bg-huayun-beige hover:bg-huayun-gold text-huayun-brown rounded-lg text-sm font-medium transition-colors">重试</button>
              </div>
            </motion.div>
          )}
          {resultUrl && (
            <motion.div className="mt-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
              <div className="rounded-[16px] p-6" style={{
                background: 'linear-gradient(135deg,rgba(255,255,255,0.85),rgba(232,227,209,0.3))',
                backdropFilter: 'blur(16px)', border: '1px solid rgba(232,227,209,0.3)',
              }}>
                <h3 className="text-huayun-brown text-lg font-medium mb-4">书画生成结果</h3>
                <img src={resultUrl} alt="书画结果" className="w-full rounded-xl object-contain max-h-[600px]" />
                <a href={resultUrl} download className="block mt-3 text-center text-huayun-gold hover:underline text-sm">下载书画作品</a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      }
      actionsSection={
        <ActionButtons
          onSubmit={handleSubmit} onClear={handleClear}
          onCancel={() => { pollingTimeoutRef.current && clearTimeout(pollingTimeoutRef.current); setIsLoading(false); }}
          isLoading={isLoading} submitLabel="开始生成" loadingLabel="AI生成中..." submitIcon={submitIcon} clearIcon={clearIcon}
        />
      }
    />
  );
}
