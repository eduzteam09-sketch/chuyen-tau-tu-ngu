// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Play, ArrowRight, RotateCcw, Volume2, Star } from 'lucide-react';

// --- DATA: BỘ TỪ VỰNG NGHỀ NGHIỆP ---
const WORD_DATA = [
  {
    id: 'doctor',
    word: 'Bác sĩ',
    // Sử dụng link ảnh an toàn đã được kiểm chứng để tránh lỗi hiển thị
    image: 'https://hthaostudio.com/wp-content/uploads/2022/03/Anh-bac-si-nam-8-min.jpg',
    fallbackEmoji: '👨‍⚕️',
    carriages: [
      {
        type: 'name',
        title: 'Trạm Khởi Hành',
        goal: 'Gọi tên',
        question: 'Bé ơi, người trong bức tranh làm nghề gì nhỉ?',
        keywords: ['bác sĩ', 'bác sỹ', 'y bác sĩ', 'bác si'],
        hint: 'Cô gợi ý nhé, người này hay khám bệnh cho mọi người. Đó là ai nhỉ?',
        success: 'Chính xác! Đây là Bác sĩ.'
      },
      {
        type: 'describe',
        title: 'Trạm Khám Phá',
        goal: 'Mô tả',
        question: 'Bé hãy nhìn xem, bác sĩ đang mặc áo màu gì và đeo cái gì trên cổ thế?',
        // Đánh giá đa tầng: Bé phải nói đủ cả 2 ý (Màu sắc + Đồ vật)
        requiredConditions: [
          { keys: ['trắng', 'màu trắng', 'áo trắng'], hint: 'Bé nhìn kĩ xem bác sĩ đang mặc áo màu gì nhỉ? Bé nói lại nhé!' },
          { keys: ['ống nghe', 'tai nghe'], hint: 'Đúng là áo màu trắng rồi, nhưng trên cổ bác sĩ còn đeo cái gì nữa nhỉ?' }
        ],
        success: 'Giỏi quá! Bác sĩ mặc áo blouse trắng và đeo ống nghe.'
      },
      {
        type: 'sentence',
        title: 'Trạm Lắp Ghép',
        goal: 'Đặt câu',
        question: 'Bé giỏi quá! Bây giờ, bé hãy dùng từ "Bác sĩ" để nói thành một câu hoàn chỉnh cho cô nghe nhé!',
        minWords: 4, 
        // Đánh giá đa tầng: Câu phải có Chủ ngữ + Hành động
        requiredConditions: [
          { keys: ['bác sĩ', 'bác sỹ', 'bác si'], hint: 'Bé quên nhắc đến "Bác sĩ" trong câu rồi, bé thử nói lại nhé!' },
          { keys: ['khám', 'chữa', 'làm việc', 'giúp', 'chăm sóc'], hint: 'Bác sĩ đang làm hành động gì nhỉ? Bé thêm từ chỉ hành động vào câu nhé!' }
        ],
        success: 'Tuyệt vời! Câu của bé rất đầy đủ ý nghĩa.'
      },
      {
        type: 'apply',
        title: 'Trạm Về Đích',
        goal: 'Liên hệ',
        question: 'Khi bé bị đau bụng, bị sốt hoặc bị ho thì bé phải đi gặp ai để khám bệnh nhỉ?',
        keywords: ['bác sĩ', 'bác sỹ', 'bác si', 'gặp bác sĩ', 'đi bác sĩ', 'y sĩ', 'khám', 'bệnh viện'],
        hint: 'Khi bị ốm, bị ho thì ai là người sẽ khám bệnh và cho bé uống thuốc để mau khỏe lại nhỉ?',
        success: 'Đúng rồi! Khi bị đau bụng hay bị ho, chúng mình cần đi gặp bác sĩ để khám bệnh nhé. Chúc mừng bé đã hoàn thành chuyến tàu!'
      }
    ]
  },
  {
    id: 'firefighter',
    word: 'Lính cứu hỏa',
    image: 'https://suckhoedoisong.qltns.mediacdn.vn/324455921873985536/2023/8/4/ung-thu-18-1691136661829799634109.jpg',
    fallbackEmoji: '🧑‍🚒',
    carriages: [
      {
        type: 'name',
        title: 'Trạm Khởi Hành',
        goal: 'Gọi tên',
        question: 'Bé ơi, chú này mặc áo đỏ, đội mũ vàng, chú làm nghề gì nhỉ?',
        keywords: ['lính cứu hỏa', 'cứu hỏa', 'chữa cháy', 'lính chữa cháy'],
        hint: 'Chú ấy dùng vòi nước để dập tắt đám cháy. Đó là ai nhỉ?',
        success: 'Chính xác! Đây là chú Lính cứu hỏa.'
      },
      {
        type: 'describe',
        title: 'Trạm Khám Phá',
        goal: 'Mô tả',
        question: 'Bé thấy chú lính cứu hỏa đang cầm cái gì trên tay để xịt nước thế?',
        requiredConditions: [
          { keys: ['vòi', 'ống'], hint: 'Chú ấy đang cầm cái gì dài dài nhỉ? Bé nói lại nhé!' },
          { keys: ['nước', 'xịt', 'phun'], hint: 'Đúng là cái vòi rồi, nhưng vòi đó dùng để xịt cái gì ra nhỉ?' }
        ],
        success: 'Đúng rồi! Chú lính cứu hỏa đang cầm vòi xịt nước rất to.'
      },
      {
        type: 'sentence',
        title: 'Trạm Lắp Ghép',
        goal: 'Đặt câu',
        question: 'Bây giờ, bé hãy nói một câu thật dài có từ "Lính cứu hỏa" cho cô nghe nhé!',
        minWords: 4,
        requiredConditions: [
          { keys: ['cứu hỏa', 'chữa cháy'], hint: 'Bé nhớ phải nhắc đến "chú lính cứu hỏa" trong câu nhé!' },
          { keys: ['dập lửa', 'xịt nước', 'giúp', 'cứu', 'chữa cháy'], hint: 'Chú lính cứu hỏa đang làm hành động gì? Bé bổ sung hành động vào câu nhé!' }
        ],
        success: 'Câu của bé rất giỏi và đầy đủ!'
      },
      {
        type: 'apply',
        title: 'Trạm Về Đích',
        goal: 'Liên hệ',
        question: 'Khi thấy có đám cháy to hoặc hỏa hoạn nguy hiểm, chúng mình phải gọi ai đến dập lửa giúp nhỉ?',
        keywords: ['cứu hỏa', 'chữa cháy', 'xe cứu hỏa', 'chú cứu hỏa'],
        hint: 'Khi có lửa cháy to, ai sẽ mặc đồ bảo hộ và đi xe cứu hỏa đến dập lửa giúp chúng mình nhỉ?',
        success: 'Chính xác! Khi có hỏa hoạn, các chú lính cứu hỏa sẽ nhanh chóng đến dập lửa ngay. Bé thật thông minh!'
      }
    ]
  }
];

// --- SOUND EFFECTS ---
const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); 
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); 
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2); 
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'hint') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) { console.log("Audio not supported"); }
};

export default function WordTrainGame() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [carriageIndex, setCarriageIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [micStatus, setMicStatus] = useState('idle'); 
  const [imgError, setImgError] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [stars, setStars] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isGameComplete, setIsGameComplete] = useState(false);
  
  const recognitionRef = useRef(null);
  const ttsAudioRef = useRef(null);

  const evaluateAnswerRef = useRef(null);
  const speakRef = useRef(null);
  
  // THÊM REF ĐỂ LƯU TRỮ CÁC Ý BÉ ĐÃ TRẢ LỜI ĐÚNG (CHỐNG LẶP VÔ TẬN)
  const fulfilledConditionsRef = useRef([]);

  const currentWordData = WORD_DATA[currentWordIndex];
  const currentCarriage = currentWordData.carriages[carriageIndex];

  useEffect(() => {
    evaluateAnswerRef.current = evaluateAnswer;
    speakRef.current = speak;
  });

  // RESET BỘ NHỚ CÁC Ý ĐÃ TRẢ LỜI KHI ĐỔI TOA HOẶC ĐỔI TỪ
  useEffect(() => {
    fulfilledConditionsRef.current = [];
  }, [carriageIndex, currentWordIndex]);

  useEffect(() => {
    setImgError(false);
  }, [currentWordIndex]);

  useEffect(() => {
    let meta = document.querySelector('meta[name="referrer"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'referrer';
      meta.content = 'no-referrer';
      document.head.appendChild(meta);
    }
    initSpeechRecognition();
  }, []);

  const initSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'vi-VN';
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        if (evaluateAnswerRef.current) {
          evaluateAnswerRef.current(text);
        }
      };

      recognitionRef.current.onerror = (event) => {
        if (event.error === 'no-speech') {
          if (speakRef.current) {
            speakRef.current("Cô chưa nghe rõ, bé nói lại to lên nhé!");
          }
          setIsListening(false);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  };

  const speak = (text, callback = null) => {
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
    }
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=vi&client=tw-ob`;
    const audio = new Audio(url);
    ttsAudioRef.current = audio;
    
    audio.onended = () => {
      if (callback) callback();
    };
    audio.play().catch(e => console.log("Lỗi tự động phát âm thanh:", e));
    setAiFeedback(text);
  };

  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setMicStatus('granted');
    } catch (e) {
      console.log("Mic permission denied");
      setMicStatus('denied');
    }
  };

  const handleStart = () => {
    setIsStarted(true);
    triggerCarriage(0);
  };

  const triggerCarriage = (index) => {
    setTranscript('');
    const carriageData = currentWordData.carriages[index];
    speak(carriageData.question);
  };

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (ttsAudioRef.current) ttsAudioRef.current.pause();
      setTranscript('Đang nghe...');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  // --- LOGIC CHẤM ĐIỂM AI ĐA TẦNG (MULTI-LAYER) CÓ BỘ NHỚ LƯU TRẠNG THÁI ---
  const evaluateAnswer = (userText) => {
    const textLower = userText.toLowerCase().replace(/[.,!?;:]/g, '');
    let isCorrect = false;
    let fallbackHint = currentCarriage.hint;

    if (currentCarriage.type === 'name' || currentCarriage.type === 'apply') {
      isCorrect = currentCarriage.keywords.some(kw => textLower.includes(kw));
    } 
    else if (currentCarriage.type === 'describe' || currentCarriage.type === 'sentence') {
      // Đánh giá đa tầng: Kiểm tra từng điều kiện bắt buộc và lưu trạng thái
      let allConditionsMet = true;
      
      for (let i = 0; i < currentCarriage.requiredConditions.length; i++) {
        const condition = currentCarriage.requiredConditions[i];
        const alreadyMet = fulfilledConditionsRef.current.includes(i);
        const metNow = condition.keys.some(kw => textLower.includes(kw));

        // Nếu bé vừa nói đúng ý này, lập tức lưu vào bộ nhớ để không hỏi lại nữa
        if (metNow && !alreadyMet) {
          fulfilledConditionsRef.current.push(i);
        }

        // Nếu ý này chưa được đáp ứng (cả trước đó lẫn hiện tại)
        if (!fulfilledConditionsRef.current.includes(i)) {
          allConditionsMet = false;
          fallbackHint = condition.hint; // Gợi ý chính xác ý bé đang thiếu
          break; // Dừng lại để nhắc bé ý này, không hỏi dồn dập
        }
      }

      // Pass luôn nếu bé đã lần lượt ghép đủ các ý qua các lần trả lời
      isCorrect = allConditionsMet;
    }

    if (isCorrect) {
      playSound('success');
      setStars(prev => prev + 1);
      triggerConfetti();
      speak(currentCarriage.success, () => {
        if (carriageIndex < currentWordData.carriages.length - 1) {
          setTimeout(() => {
            setCarriageIndex(prev => prev + 1);
            triggerCarriage(carriageIndex + 1);
          }, 1000);
        } else {
          setTimeout(() => setIsGameComplete(true), 1500);
        }
      });
    } else {
      playSound('hint');
      speak(fallbackHint);
    }
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
  };

  const handleNextWord = () => {
    if (currentWordIndex < WORD_DATA.length - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setCarriageIndex(0);
      setIsGameComplete(false);
      setImgError(false);
      triggerCarriage(0);
    } else {
      setCurrentWordIndex(0);
      setCarriageIndex(0);
      setStars(0);
      setIsGameComplete(false);
      setIsStarted(false);
      setMicStatus('idle');
      setImgError(false);
    }
  };

  if (!isStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-300 flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl max-w-lg w-full border-4 border-white">
          <div className="text-6xl mb-4">🚂☁️☁️</div>
          <h1 className="text-4xl font-extrabold text-blue-600 mb-4 drop-shadow-md">
            Chuyến Tàu Từ Ngữ
          </h1>
          <p className="text-xl text-gray-700 mb-8 font-medium">
            Cùng Cô Cún học từ vựng thật sâu qua 4 toa tàu thử thách nhé!
          </p>
          
          {micStatus === 'idle' && (
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm text-gray-500 italic">Trò chơi cần sử dụng Micro để nghe bé trả lời.</p>
              <button 
                onClick={requestMicPermission}
                className="w-full bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white text-xl font-bold py-4 px-8 rounded-full shadow-[0_6px_0_#1e40af] hover:shadow-[0_2px_0_#1e40af] hover:translate-y-1 transition-all flex items-center justify-center gap-2"
              >
                <Mic size={24} /> Cấp quyền Micro để chơi
              </button>
            </div>
          )}

          {micStatus === 'granted' && (
            <button 
              onClick={handleStart}
              className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white text-2xl font-bold py-4 px-8 rounded-full shadow-[0_6px_0_#059669] hover:shadow-[0_2px_0_#059669] hover:translate-y-1 transition-all"
            >
              Bắt Đầu Chơi Nào! 🚀
            </button>
          )}

          {micStatus === 'denied' && (
            <div className="bg-red-50 p-4 rounded-xl border-2 border-red-200">
              <p className="text-red-600 font-bold mb-2">Không thể truy cập Micro ⚠️</p>
              <p className="text-red-500 text-sm">Bé cần nhờ ba mẹ cho phép trình duyệt sử dụng Micro, sau đó tải lại trang (F5) để tiếp tục nhé!</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-emerald-200 p-4 font-sans flex flex-col items-center overflow-hidden relative">
      
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div 
              key={i} 
              className="absolute w-4 h-4 rounded-full animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-20px`,
                backgroundColor: ['#ef4444', '#eab308', '#22c55e', '#3b82f6', '#a855f7'][Math.floor(Math.random() * 5)],
                animationDuration: `${Math.random() * 2 + 1}s`,
                animationDelay: `${Math.random() * 0.5}s`,
                transform: `translateY(100vh) rotate(${Math.random() * 360}deg)`
              }}
            />
          ))}
        </div>
      )}

      <div className="w-full max-w-4xl flex justify-between items-center bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-md mb-6 border-2 border-white z-10">
        <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-full border-2 border-yellow-400">
          <Star className="text-yellow-500 w-8 h-8 fill-yellow-500 animate-pulse" />
          <span className="text-2xl font-bold text-yellow-700">{stars}</span>
        </div>
        <div className="text-xl font-bold text-blue-600 bg-blue-100 px-4 py-2 rounded-full border-2 border-blue-300">
          Chủ đề: Nghề Nghiệp
        </div>
      </div>

      <div className="w-full max-w-4xl mb-6 relative z-10">
        <div className="flex justify-between items-end relative px-4">
          <div className="absolute bottom-2 left-0 right-0 h-3 bg-gray-600 rounded-full border-b-4 border-gray-800"></div>
          <div className="text-5xl z-10 animate-bounce" style={{ animationDuration: '2s' }}>🚂</div>
          {currentWordData.carriages.map((c, idx) => (
            <div key={idx} className="flex flex-col items-center z-10">
              <div className={`text-sm font-bold px-2 py-1 rounded-full mb-1 transition-all ${
                carriageIndex === idx ? 'bg-orange-500 text-white shadow-lg scale-110' : 
                carriageIndex > idx ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                {c.goal}
              </div>
              <div className={`text-4xl transition-all ${
                carriageIndex === idx ? 'scale-125 drop-shadow-[0_0_15px_rgba(251,146,60,0.8)]' : 
                carriageIndex > idx ? 'opacity-80' : 'opacity-50 grayscale'
              }`}>
                {carriageIndex > idx ? '📦' : '🚃'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full max-w-4xl flex-1 flex flex-col md:flex-row gap-6 z-10">
        <div className="w-full md:w-1/2 bg-white p-3 rounded-3xl shadow-xl border-4 border-white flex flex-col relative group">
           <div className="flex-1 w-full h-full relative overflow-hidden rounded-2xl shadow-inner min-h-[300px]">
             {!imgError ? (
               <img 
                  src={currentWordData.image} 
                  alt="Hình ảnh minh họa thực tế"
                  onError={() => {
                    console.log("Image loading error, falling back to emoji");
                    setImgError(true);
                  }}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
               />
             ) : (
               <div className="absolute inset-0 bg-blue-50 flex items-center justify-center text-9xl">
                 {currentWordData.fallbackEmoji}
               </div>
             )}
           </div>
        </div>

        <div className="w-full md:w-1/2 flex flex-col gap-4">
          <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-blue-100 flex-1 relative">
            <div className="absolute -top-6 -left-6 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-4xl border-4 border-white shadow-md z-20">
              🐶
            </div>
            <div className="ml-8">
              <h3 className="text-xl font-bold text-blue-500 mb-2">{currentCarriage.title}</h3>
              <p className="text-2xl text-gray-800 font-medium leading-relaxed">
                {aiFeedback || currentCarriage.question}
              </p>
              <button 
                onClick={() => speak(currentCarriage.question)}
                className="mt-4 flex items-center gap-2 text-blue-500 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-full font-bold transition-colors"
              >
                <Volume2 size={20} /> Nghe lại câu hỏi
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-xl border-4 border-white flex flex-col items-center justify-center">
            <div className="h-8 mb-4">
              {transcript && (
                <p className="text-lg text-gray-500 italic">"{transcript}"</p>
              )}
            </div>

            <button
              onClick={toggleListen}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                isListening 
                ? 'bg-red-500 scale-110 shadow-[0_0_40px_rgba(239,68,68,0.6)]' 
                : 'bg-gradient-to-b from-blue-400 to-blue-600 shadow-[0_8px_0_#1e3a8a] hover:translate-y-1 hover:shadow-[0_4px_0_#1e3a8a]'
              }`}
            >
              {isListening && (
                <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-75"></div>
              )}
              <Mic className="text-white w-12 h-12" />
            </button>
            <p className="mt-4 text-gray-600 font-bold text-lg">
              {isListening ? 'Đang lắng nghe bé...' : 'Bấm để trả lời cô Cún nhé!'}
            </p>
          </div>
        </div>
      </div>

      {isGameComplete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-10 rounded-[3rem] shadow-2xl text-center max-w-lg w-full border-8 border-yellow-400 animate-bounce" style={{ animationIterationCount: 1 }}>
            <div className="text-8xl mb-6">🏆</div>
            <h2 className="text-4xl font-extrabold text-orange-500 mb-4">Tuyệt Vời!</h2>
            <p className="text-2xl text-gray-700 mb-8 font-medium">
              Bé đã vượt qua chuyến tàu của từ <strong className="text-blue-600 text-3xl">{currentWordData.word}</strong> rồi!
            </p>
            <button
              onClick={handleNextWord}
              className="w-full bg-gradient-to-r from-orange-400 to-red-500 text-white text-2xl font-bold py-4 px-8 rounded-full shadow-[0_6px_0_#991b1b] hover:translate-y-1 hover:shadow-[0_2px_0_#991b1b] transition-all flex items-center justify-center gap-3"
            >
              Chơi Từ Tiếp Theo <ArrowRight size={28} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}