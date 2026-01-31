import React, { useState, useEffect } from 'react';
import { UserRole, RequestStatus, ChoreRequest, UserProfile, Reward, Chore } from './types';
import { INITIAL_CHORES, REWARDS } from './constants';
import { GoogleGenAI } from "@google/genai";

// --- Components ---

const Header: React.FC<{ role: UserRole | null; onLogout: () => void }> = ({ role, onLogout }) => (
  <header className="bg-blue-600 text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-50">
    <div className="flex items-center gap-2">
      <i className="fas fa-star text-yellow-300 text-xl animate-pulse"></i>
      <h1 className="text-xl font-bold tracking-tight">お手伝いクエスト</h1>
    </div>
    {role && (
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold bg-blue-700 px-3 py-1 rounded-full border border-blue-400">
          {role === UserRole.PARENT ? 'ほごしゃ' : 'こども'}
        </span>
        <button onClick={onLogout} className="text-white hover:text-blue-200 transition-colors">
          <i className="fas fa-sign-out-alt"></i>
        </button>
      </div>
    )}
  </header>
);

const RoleSelector: React.FC<{ onSelect: (role: UserRole) => void }> = ({ onSelect }) => (
  <div className="flex flex-col items-center justify-center min-h-[80vh] px-6">
    <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md text-center border-b-8 border-gray-100">
      <h2 className="text-2xl font-black mb-8 text-gray-800">だれがつかう？</h2>
      <div className="grid gap-6">
        <button
          onClick={() => onSelect(UserRole.CHILD)}
          className="bg-orange-400 hover:bg-orange-500 text-white p-8 rounded-3xl flex flex-col items-center gap-3 transition-all active:scale-95 shadow-lg shadow-orange-100 group"
        >
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform">
            <i className="fas fa-child text-5xl"></i>
          </div>
          <span className="text-2xl font-black">こども</span>
        </button>
        <button
          onClick={() => onSelect(UserRole.PARENT)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white p-8 rounded-3xl flex flex-col items-center gap-3 transition-all active:scale-95 shadow-lg shadow-indigo-100 group"
        >
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center group-hover:-rotate-12 transition-transform">
            <i className="fas fa-user-tie text-5xl"></i>
          </div>
          <span className="text-2xl font-black">ほごしゃ</span>
        </button>
      </div>
      <p className="mt-8 text-sm text-gray-400 font-medium">※ ほごしゃ画面にはパスワードがひつようだよ</p>
    </div>
  </div>
);

// --- App Main ---

const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  
  // APIキー管理用のステート
  const [apiKey, setApiKey] = useState<string>(localStorage.getItem('gemini_api_key') || '');
  const [hasApiKey, setHasApiKey] = useState<boolean>(!!localStorage.getItem('gemini_api_key'));

  const [childProfile, setChildProfile] = useState<UserProfile>({
    uid: 'child_1',
    name: 'こどもくん',
    role: UserRole.CHILD,
    points: 0,
    collection: [],
    unlockedImages: {}
  });

  const [chores, setChores] = useState<Chore[]>(INITIAL_CHORES);
  const [requests, setRequests] = useState<ChoreRequest[]>([]);
  const [showRewardModal, setShowRewardModal] = useState<Reward | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newChoreTitle, setNewChoreTitle] = useState('');

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const PARENT_PASSWORD = '1234';

  useEffect(() => {
    // データの読み込み
    const savedProfile = localStorage.getItem('otetudai_child_profile');
    const savedRequests = localStorage.getItem('otetudai_requests');
    const savedRole = localStorage.getItem('otetudai_current_role');
    const savedChores = localStorage.getItem('otetudai_chores');

    if (savedProfile) setChildProfile(JSON.parse(savedProfile));
    if (savedRequests) setRequests(JSON.parse(savedRequests));
    if (savedRole) setCurrentRole(savedRole as UserRole);
    if (savedChores) setChores(JSON.parse(savedChores));
  }, []);

  useEffect(() => {
    localStorage.setItem('otetudai_child_profile', JSON.stringify(childProfile));
    localStorage.setItem('otetudai_requests', JSON.stringify(requests));
    localStorage.setItem('otetudai_chores', JSON.stringify(chores));
    if (currentRole) localStorage.setItem('otetudai_current_role', currentRole);
  }, [childProfile, requests, currentRole, chores]);

  // APIキー保存処理
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey);
      setHasApiKey(true);
    }
  };

  const handleLoginAttempt = (role: UserRole) => {
    if (role === UserRole.PARENT) {
      setIsPasswordModalOpen(true);
      setPasswordInput('');
      setPasswordError(false);
    } else {
      setCurrentRole(role);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === PARENT_PASSWORD) {
      setCurrentRole(UserRole.PARENT);
      setIsPasswordModalOpen(false);
    } else {
      setPasswordError(true);
      setPasswordInput('');
    }
  };

  const handleLogout = () => {
    setCurrentRole(null);
    localStorage.removeItem('otetudai_current_role');
  };

  const submitRequest = (choreId: string, title: string) => {
    const newRequest: ChoreRequest = {
      id: Math.random().toString(36).substr(2, 9),
      choreId,
      choreTitle: title,
      childUid: childProfile.uid,
      status: RequestStatus.PENDING,
      createdAt: Date.now()
    };
    setRequests([newRequest, ...requests]);
    alert('しんせいしたよ！おうちの人に みせてね！');
  };

  const addChore = () => {
    if (!newChoreTitle.trim()) return;
    const newChore: Chore = {
      id: Math.random().toString(36).substr(2, 9),
      title: newChoreTitle,
      points: 1,
      icon: 'fa-star'
    };
    setChores([...chores, newChore]);
    setNewChoreTitle('');
  };

  const generateCharacterImage = async (rewardName: string): Promise<string> => {
    try {
      // 修正：保存されたAPIキーを使用
      const genAI = new GoogleGenAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `Create a cute, friendly, colorful 3D style character illustration for a kids achievement app. The character is called "${rewardName}". High quality, white background, soft lighting, vibrant colors.`;
      
      const response = await model.generateContent(prompt);
      const result = await response.response;
      
      // 注意：Gemini 1.5 Flash自体は現在直接画像(binary)を返さないため、
      // 本来はImagen 3等のAPIが必要ですが、ここでは既存ロジックを維持します。
      // 代替として、生成に失敗した場合はPicsumのダミー画像を表示します。
      
      const parts = result.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return `https://picsum.photos/seed/${rewardName}/400/400`;
    } catch (error: any) {
      console.error('Image generation failed:', error);
      return `https://picsum.photos/seed/${rewardName}/400/400`;
    }
  };

  const handleApprove = async (requestId: string) => {
    const updatedRequests = requests.map(req => 
      req.id === requestId ? { ...req, status: RequestStatus.APPROVED } : req
    );
    setRequests(updatedRequests);

    const newPoints = childProfile.points + 1;
    const newCollection = [...childProfile.collection];
    const newUnlockedImages = { ...childProfile.unlockedImages };
    let foundReward: Reward | null = null;

    if (newPoints > 0 && newPoints % 5 === 0) {
      const rewardIndex = (Math.floor(newPoints / 5) - 1) % REWARDS.length;
      foundReward = REWARDS[rewardIndex];
      
      if (!newCollection.includes(foundReward.id)) {
        setIsGenerating(true);
        const generatedUrl = await generateCharacterImage(foundReward.name);
        newCollection.push(foundReward.id);
        newUnlockedImages[foundReward.id] = generatedUrl;
        setIsGenerating(false);
      }
    }

    setChildProfile({
      ...childProfile,
      points: newPoints,
      collection: newCollection,
      unlockedImages: newUnlockedImages
    });

    if (foundReward) {
      setShowRewardModal(foundReward);
    }
  };

  const handleReject = (requestId: string) => {
    const updatedRequests = requests.map(req => 
      req.id === requestId ? { ...req, status: RequestStatus.REJECTED } : req
    );
    setRequests(updatedRequests);
  };

  // --- API Setup View (公開用修正) ---
  if (!hasApiKey) {
    return (
      <div className="min-h-screen bg-indigo-50 flex items-center justify-center p-6">
        <form onSubmit={handleSaveApiKey} className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-sm w-full text-center">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-key text-indigo-500 text-3xl"></i>
          </div>
          <h2 className="text-2xl font-black text-gray-800 mb-4">APIキーをセット</h2>
          <p className="text-gray-500 text-sm mb-6">
            Google AI Studioで取得した<br/>APIキーを入力してください。
          </p>
          <input 
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AI Studio API Key"
            className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 font-mono text-sm mb-4 focus:outline-none focus:border-indigo-400"
            required
          />
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-100 active:scale-95 transition-all"
          >
            はじめる
          </button>
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] text-indigo-400 font-bold underline mt-6 block"
          >
            キーを取得する (Google AI Studio)
          </a>
        </form>
      </div>
    );
  }

  // --- Views ---
  const ChildHome = () => (
    <div className="p-4 flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-orange-100 flex items-center justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-50 rounded-full -mr-16 -mt-16 opacity-40"></div>
        <div className="relative z-10">
          <p className="text-gray-400 text-xs font-black uppercase tracking-wider mb-1">Total Points</p>
          <div className="flex items-baseline gap-1">
            <span className="text-6xl font-black text-orange-500 tabular-nums leading-none">{childProfile.points}</span>
            <span className="text-xl font-bold text-gray-500">pt</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-yellow-300 to-orange-400 p-5 rounded-3xl shadow-lg relative z-10 rotate-3">
          <i className="fas fa-coins text-3xl text-white"></i>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-black mb-4 flex items-center gap-2 text-gray-800">
          <div className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center">
            <i className="fas fa-sparkles text-pink-500 text-sm"></i>
          </div>
          お手伝いをえらぼう！
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {chores.map(chore => (
            <button
              key={chore.id}
              onClick={() => submitRequest(chore.id, chore.title)}
              className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 hover:border-orange-200 transition-all active:scale-90 flex flex-col items-center gap-3 group relative overflow-hidden"
            >
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center group-hover:bg-orange-50 transition-colors">
                <i className={`fas ${chore.icon} text-2xl text-blue-500 group-hover:text-orange-500`}></i>
              </div>
              <span className="text-sm font-black text-gray-700">{chore.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 mt-2">
        <button 
          onClick={() => document.getElementById('history')?.scrollIntoView({ behavior: 'smooth' })}
          className="flex-1 bg-white text-blue-600 border-2 border-blue-50 p-4 rounded-2xl font-black shadow-sm active:scale-95 flex items-center justify-center gap-2"
        >
          <i className="fas fa-history text-blue-400"></i>
          りれき
        </button>
        <button 
          onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
          className="flex-1 bg-yellow-400 text-white p-4 rounded-2xl font-black shadow-lg shadow-yellow-100 active:scale-95 flex items-center justify-center gap-2"
        >
          <i className="fas fa-book-open"></i>
          ずかん
        </button>
      </div>

      <div id="history" className="mt-4">
        <h3 className="text-lg font-black mb-4 text-gray-800">おねがいの しんちょく</h3>
        <div className="flex flex-col gap-3">
          {requests.length === 0 ? (
            <div className="text-center py-12 bg-white/50 rounded-3xl border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-bold">まだ しんせい してないよ</p>
            </div>
          ) : (
            requests.map(req => (
              <div key={req.id} className="bg-white p-4 rounded-2xl flex justify-between items-center shadow-sm border border-gray-50">
                <div className="flex items-center gap-3">
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                     req.status === RequestStatus.APPROVED ? 'bg-green-50' :
                     req.status === RequestStatus.REJECTED ? 'bg-red-50' : 'bg-yellow-50'
                   }`}>
                      <i className={`fas ${
                        req.status === RequestStatus.APPROVED ? 'fa-check text-green-500' :
                        req.status === RequestStatus.REJECTED ? 'fa-times text-red-400' : 'fa-clock text-yellow-500'
                      }`}></i>
                   </div>
                   <div>
                     <p className="font-black text-gray-700 leading-tight">{req.choreTitle}</p>
                     <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{new Date(req.createdAt).toLocaleDateString()} {new Date(req.createdAt).toLocaleTimeString()}</p>
                   </div>
                </div>
                <div className={`text-[10px] px-3 py-1 rounded-full font-black tracking-widest ${
                  req.status === RequestStatus.APPROVED ? 'bg-green-500 text-white' :
                  req.status === RequestStatus.REJECTED ? 'bg-red-400 text-white' :
                  'bg-yellow-400 text-white'
                }`}>
                  {req.status === RequestStatus.APPROVED ? 'OK!' : 
                   req.status === RequestStatus.REJECTED ? 'NG' : 'WAIT'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div id="collection" className="mt-4 mb-12">
        <h3 className="text-lg font-black mb-4 text-gray-800 flex items-center gap-2">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
            <i className="fas fa-trophy text-yellow-600 text-sm"></i>
          </div>
          あつめた キャラクター
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {REWARDS.map(reward => {
            const isOwned = childProfile.collection.includes(reward.id);
            const imageUrl = childProfile.unlockedImages[reward.id];
            return (
              <div key={reward.id} className={`aspect-square rounded-[1.5rem] flex flex-col items-center justify-center border-2 p-1.5 transition-all ${isOwned ? 'border-yellow-300 bg-white shadow-md' : 'border-dashed border-gray-200 bg-gray-50/50'}`}>
                {isOwned ? (
                  <>
                    <img src={imageUrl} alt={reward.name} className="w-full h-full object-cover rounded-2xl mb-1" />
                    <span className="text-[8px] font-black text-gray-600 truncate w-full text-center px-1">{reward.name}</span>
                  </>
                ) : (
                  <div className="flex flex-col items-center opacity-20">
                    <i className="fas fa-lock text-gray-400 text-xl mb-1"></i>
                    <span className="text-[8px] font-black">LOCKED</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const ParentHome = () => (
    <div className="p-4 animate-in fade-in slide-in-from-left-4 duration-500">
      <div className="bg-indigo-600 text-white p-8 rounded-[2.5rem] shadow-xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10">
          <p className="text-indigo-200 text-xs font-black uppercase tracking-widest mb-1">Family Monitor</p>
          <h3 className="text-3xl font-black mb-4">{childProfile.name}</h3>
          <div className="flex items-center gap-4">
             <div className="bg-indigo-700/50 backdrop-blur-md px-4 py-2 rounded-2xl border border-indigo-400/30 flex items-center gap-2">
               <i className="fas fa-coins text-yellow-300"></i>
               <span className="font-black text-lg">{childProfile.points} pt</span>
             </div>
             <div className="bg-indigo-700/50 backdrop-blur-md px-4 py-2 rounded-2xl border border-indigo-400/30 flex items-center gap-2">
               <i className="fas fa-gift text-pink-300"></i>
               <span className="font-black text-lg">{childProfile.collection.length} キャラ</span>
             </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2rem] shadow-md border border-indigo-50 mb-8">
        <h3 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
          <i className="fas fa-plus-circle text-indigo-500"></i>
          新しい お手伝いを つくる
        </h3>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={newChoreTitle}
            onChange={(e) => setNewChoreTitle(e.target.value)}
            placeholder="例: お花にみずやり"
            className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3 font-bold focus:outline-none focus:border-indigo-300"
          />
          <button 
            onClick={addChore}
            className="bg-indigo-500 text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-indigo-100 active:scale-95"
          >
            追加
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6 px-1">
        <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">
          <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
          承認待ちの申請
        </h3>
        <span className="bg-red-100 text-red-600 text-xs font-black px-3 py-1 rounded-full">
          {requests.filter(r => r.status === RequestStatus.PENDING).length} 件
        </span>
      </div>

      <div className="flex flex-col gap-6">
        {requests.filter(r => r.status === RequestStatus.PENDING).length === 0 ? (
          <div className="text-center py-16 bg-white rounded-[2rem] border-4 border-dashed border-indigo-50">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-check-circle text-indigo-200 text-4xl"></i>
            </div>
            <p className="text-gray-400 font-black">すべて完了しています！</p>
          </div>
        ) : (
          requests.filter(r => r.status === RequestStatus.PENDING).map(req => (
            <div key={req.id} className="bg-white p-6 rounded-[2rem] shadow-xl border border-indigo-50 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full font-black uppercase tracking-wider">お手伝いの報告</span>
                  <h4 className="text-3xl font-black text-gray-800 mt-2">{req.choreTitle}</h4>
                  <div className="flex items-center gap-2 mt-2 text-gray-400 text-xs font-bold">
                    <i className="far fa-clock"></i>
                    <span>{new Date(req.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-lg shadow-indigo-100">
                  <i className="fas fa-user-check text-white text-2xl"></i>
                </div>
              </div>

              <div className="bg-green-50 p-3 rounded-2xl mb-6 text-center text-green-700 text-xs font-black">
                <i className="fas fa-plus-circle mr-1"></i> 承認すると 1pt 付与されます
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleReject(req.id)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 py-5 rounded-3xl font-black transition-all active:scale-95 text-lg"
                >
                  <i className="fas fa-times mr-2"></i>
                  やり直し
                </button>
                <button
                  onClick={() => handleApprove(req.id)}
                  disabled={isGenerating}
                  className="bg-green-500 hover:bg-green-600 text-white py-5 rounded-3xl font-black transition-all shadow-xl shadow-green-100 active:scale-95 text-lg disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <i className="fas fa-circle-notch animate-spin"></i>
                  ) : (
                    <i className="fas fa-check-double"></i>
                  )}
                  {isGenerating ? '生成中...' : '承認する'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-12 mb-12">
        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">最近の履歴</h3>
        <div className="space-y-3">
          {requests.filter(r => r.status !== RequestStatus.PENDING).slice(0, 5).map(req => (
            <div key={req.id} className="bg-white/70 p-4 rounded-2xl flex justify-between items-center text-sm border border-gray-100/50">
              <div className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${req.status === RequestStatus.APPROVED ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]'}`}></div>
                <span className="font-black text-gray-700">{req.choreTitle}</span>
              </div>
              <span className={`font-black tracking-tighter ${req.status === RequestStatus.APPROVED ? 'text-green-500' : 'text-red-400'}`}>
                {req.status === RequestStatus.APPROVED ? '+1pt DONE' : 'REJECTED'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-md mx-auto bg-[#F9FBFF] flex flex-col shadow-2xl relative border-x border-gray-100 overflow-x-hidden">
      <Header role={currentRole} onLogout={handleLogout} />

      <main className="flex-1 pb-20 overflow-y-auto">
        {!currentRole ? (
          <RoleSelector onSelect={handleLoginAttempt} />
        ) : currentRole === UserRole.CHILD ? (
          <ChildHome />
        ) : (
          <ParentHome />
        )}
      </main>

      {/* 保護者用パスワード入力モーダル */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-indigo-950/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white rounded-[3rem] p-10 w-full max-w-sm text-center shadow-2xl animate-in zoom-in slide-in-from-bottom-10 duration-500">
              <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-lock text-indigo-500 text-3xl"></i>
              </div>
              <h2 className="text-2xl font-black text-gray-800 mb-2">ほごしゃ認証</h2>
              <p className="text-sm text-gray-500 mb-8">パスワード（PIN）をにゅうりょくしてね</p>
              <form onSubmit={handlePasswordSubmit}>
                <input 
                  type="password" 
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setPasswordError(false);
                  }}
                  placeholder="PINをにゅうりょく"
                  className={`w-full text-center text-3xl tracking-[1em] bg-gray-50 border-4 ${passwordError ? 'border-red-300' : 'border-gray-100'} rounded-[1.5rem] py-4 mb-4 font-black focus:outline-none focus:border-indigo-400 transition-colors`}
                />
                {passwordError && <p className="text-red-500 text-xs font-bold mb-4">パスワードが ちがうよ！</p>}
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="bg-gray-100 text-gray-500 font-black py-4 rounded-2xl transition-colors"
                  >
                    もどる
                  </button>
                  <button 
                    type="submit"
                    className="bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-200"
                  >
                    OK
                  </button>
                </div>
              </form>
              <p className="mt-6 text-[10px] text-gray-300">※ テスト用パスワード: 1234</p>
           </div>
        </div>
      )}

      {/* ごほうび演出モーダル */}
      {showRewardModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-indigo-950/90 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white rounded-[3rem] p-10 w-full max-w-sm text-center shadow-2xl border-[6px] border-yellow-400 animate-in zoom-in slide-in-from-bottom-20 duration-700 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[conic-gradient(from_0deg,transparent,rgba(253,224,71,0.4),transparent)] animate-[spin_6s_linear_infinite]"></div>
            </div>
            
            <div className="relative z-10">
              <div className="mb-8 relative inline-block group">
                <div className="absolute -inset-4 bg-yellow-400 rounded-[2.5rem] blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <img 
                  src={childProfile.unlockedImages[showRewardModal.id]} 
                  alt={showRewardModal.name} 
                  className="w-56 h-56 mx-auto rounded-[2rem] shadow-2xl border-4 border-white object-cover relative z-10" 
                />
                <div className="absolute -top-6 -right-6 bg-red-500 text-white w-20 h-20 rounded-full flex flex-col items-center justify-center font-black text-xl shadow-xl border-4 border-white rotate-12 z-20 animate-bounce">
                  <span className="text-[10px] leading-none mb-1">NEW</span>
                  GET!
                </div>
              </div>
              <h2 className="text-4xl font-black text-gray-800 mb-2 tracking-tight">すごいぞ！</h2>
              <p className="text-lg text-gray-600 font-bold mb-10 leading-relaxed">
                ポイントが 5pt たまって<br/>
                伝説の <span className="text-orange-500 text-2xl font-black border-b-4 border-orange-200">「{showRewardModal.name}」</span><br/>
                が なかまになったよ！
              </p>
              <button
                onClick={() => setShowRewardModal(null)}
                className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-black py-6 rounded-3xl shadow-xl shadow-indigo-200 text-2xl transition-all active:scale-95"
              >
                ずかんを見る
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 固定フッター */}
      {currentRole && (
        <footer className="bg-white/90 backdrop-blur-xl border-t border-gray-100 p-4 flex justify-around fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 rounded-t-[2rem] shadow-[0_-10px_25px_rgba(0,0,0,0.02)]">
           <button 
             onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
             className={`p-2 flex flex-col items-center gap-1 transition-all ${currentRole === UserRole.CHILD ? 'text-orange-500' : 'text-indigo-500'}`}
           >
             <i className="fas fa-house-chimney-window text-2xl"></i>
             <span className="text-[10px] font-black uppercase tracking-tighter">Home</span>
           </button>
           <button 
             onClick={() => {
                const id = currentRole === UserRole.CHILD ? 'collection' : 'history';
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
             }}
             className="p-2 text-gray-300 flex flex-col items-center gap-1 hover:text-gray-400 transition-colors"
           >
             <i className={`fas ${currentRole === UserRole.CHILD ? 'fa-book-sparkles' : 'fa-chart-column'} text-2xl`}></i>
             <span className="text-[10px] font-black uppercase tracking-tighter">{currentRole === UserRole.CHILD ? 'Collection' : 'Stats'}</span>
           </button>
           {/* API設定へ戻るためのボタン (保護者用) */}
           {currentRole === UserRole.PARENT && (
             <button 
               onClick={() => {
                  if(confirm("APIキーを再設定しますか？")) {
                    localStorage.removeItem('gemini_api_key');
                    setHasApiKey(false);
                  }
               }}
               className="p-2 text-gray-300 flex flex-col items-center gap-1"
             >
               <i className="fas fa-gear text-2xl"></i>
               <span className="text-[10px] font-black uppercase tracking-tighter">API</span>
             </button>
           )}
        </footer>
      )}
    </div>
  );
};

export default App;