import {
  ArrowLeftRight,
  Camera,
  ChevronsLeftRight,
  Hand,
  LogOut,
  MousePointerClick,
  Rotate3D,
  ScanLine,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';

export default function GesturePanel({ videoRef, canvasRef, status, interactionActive, onSimulate }) {
  const confidence = Math.round((status.confidence || 0) * 100);

  return (
    <aside className="gesture-panel glass-panel" aria-label="手势识别状态面板">
      <div className="panel-title">
        <span className="icon-badge">
          <Camera size={18} />
        </span>
        <div>
          <p className="eyebrow">Live Camera</p>
          <h2>手势识别状态</h2>
        </div>
        <span className={`status-dot ${status.ready ? 'ready' : ''}`} title={status.ready ? 'Active' : 'Inactive'} />
      </div>

      <div className="camera-frame">
        <video ref={videoRef} autoPlay playsInline muted />
        <canvas ref={canvasRef} className="hand-overlay" aria-hidden="true" />
        {!status.ready && (
          <div className="camera-fallback">
            <ScanLine size={30} />
            <span>{status.enabled ? '正在请求摄像头权限' : '演示模式'}</span>
            <div className="demo-hand" aria-hidden="true">
              {Array.from({ length: 21 }).map((_, index) => (
                <i key={index} className={`joint joint-${index}`} />
              ))}
            </div>
          </div>
        )}
        <div className="scan-sweep" />
      </div>

      <div className="gesture-readout">
        <div>
          <span>当前手势</span>
          <strong>{status.gesture}</strong>
        </div>
        <div className="confidence">
          <span>{confidence}%</span>
          <div className="meter">
            <i style={{ width: `${Math.max(confidence, 8)}%` }} />
          </div>
        </div>
      </div>

      {status.error && <p className="gesture-error">{status.error}</p>}

      <div className={`activation ${interactionActive ? 'active' : ''}`}>
        <Sparkles size={16} />
        <span>{interactionActive ? '交互已激活' : '手势稳定确认已开启'}</span>
      </div>

      <div className="gesture-guide">
        <div>
          <Sparkles size={18} />
          <span>所有功能手势：保持短暂停顿后触发</span>
        </div>
        <div>
          <ChevronsLeftRight size={18} />
          <span>主视图张掌左右挥手：左上一张，右下一张</span>
        </div>
        <div>
          <MousePointerClick size={18} />
          <span>缩略墙轨迹扫到照片后，握拳 1 秒选中</span>
        </div>
        <div>
          <Rotate3D size={18} />
          <span>缩略墙单指滑动：旋转空间并留下短光迹</span>
        </div>
        <div>
          <Rotate3D size={18} />
          <span>主视图单指滑动：旋转当前照片</span>
        </div>
        <div>
          <ArrowLeftRight size={18} />
          <span>缩略墙张掌：推近前进，收回后退，幅度越大越远</span>
        </div>
        <div>
          <Hand size={18} />
          <span>主视图握拳 1 秒：退出当前模式</span>
        </div>
      </div>

      <div className="simulator wide">
        <button type="button" title="模拟上一张" onClick={() => onSimulate('previous')}>
          上一张
        </button>
        <button type="button" title="模拟下一张" onClick={() => onSimulate('next')}>
          下一张
        </button>
        <button type="button" title="模拟握拳选中" onClick={() => onSimulate('select')}>
          选中
        </button>
        <button type="button" title="模拟缩略墙前进" onClick={() => onSimulate('forward')}>
          前进
        </button>
        <button type="button" title="模拟缩略墙后退" onClick={() => onSimulate('backward')}>
          后退
        </button>
        <button type="button" title="模拟显示缩略图" onClick={() => onSimulate('thumbnails')}>
          缩略
        </button>
        <button type="button" title="模拟单指旋转" onClick={() => onSimulate('rotate')}>
          旋转
        </button>
        <button type="button" title="模拟返回" onClick={() => onSimulate('back')}>
          返回
        </button>
        <button type="button" title="模拟退出" onClick={() => onSimulate('exit')}>
          退出
        </button>
      </div>

      <div className="gesture-mini-legend">
        <span>
          <ArrowLeftRight size={14} /> 切换
        </span>
        <span>
          <ThumbsUp size={14} /> 选中
        </span>
        <span>
          <LogOut size={14} /> 退出
        </span>
      </div>
    </aside>
  );
}
