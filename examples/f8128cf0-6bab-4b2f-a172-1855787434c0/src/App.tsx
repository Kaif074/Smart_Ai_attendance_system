import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Download, 
  Play, 
  Pause, 
  Save,
  FileText,
  Volume2
} from 'lucide-react';
import { Document, Packer, Paragraph } from 'docx';

// 只保留最常用且确定支持的语言
const SUPPORTED_LANGUAGES = {
  'zh-CN': '中文（简体）',
  'en-US': '英语（美国）',
  'ja-JP': '日语'
};

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('zh-CN');
  const [recordingTime, setRecordingTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [isAudioReady, setIsAudioReady] = useState(false);

  const mediaRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const audioRef = useRef(new Audio());
  const audioChunksRef = useRef([]);
  const audioUrlRef = useRef('');

  // 清理旧的音频URL
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  // 初始化语音识别
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window.webkitSpeechRecognition)();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = selectedLanguage;

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscription(prev => prev + finalTranscript + (interimTranscript ? `[${interimTranscript}]` : ''));
      };

      recognition.onerror = (event) => {
        console.error('语音识别错误:', event.error);
        setTranscription(prev => prev + '\n[语音识别出错，请重试]\n');
      };

      mediaRecorderRef.current = { recognition };
    }

    return () => {
      if (mediaRecorderRef.current?.recognition) {
        mediaRecorderRef.current.recognition.stop();
      }
    };
  }, [selectedLanguage]);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  // 音频播放状态管理
  useEffect(() => {
    const audio = audioRef.current;

    const handleEnded = () => {
      setIsPlaying(false);
      setIsAudioReady(true);
    };

    const handleCanPlay = () => {
      setIsAudioReady(true);
    };

    const handleError = () => {
      setIsPlaying(false);
      setIsAudioReady(false);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
      audio.pause();
      setIsPlaying(false);
    };
  }, []);

  // 当音频URL改变时更新音频源
  useEffect(() => {
    const audio = audioRef.current;
    if (audioUrl) {
      audio.src = audioUrl;
      audio.load(); // 预加载音频
      setIsAudioReady(false); // 重置音频就绪状态
    }
  }, [audioUrl]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        if (audioUrlRef.current) {
          URL.revokeObjectURL(audioUrlRef.current);
        }
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        audioUrlRef.current = url;
        setAudioUrl(url);
      };

      mediaRecorder.start(1000);
      mediaRecorderRef.current.mediaRecorder = mediaRecorder;
      mediaRecorderRef.current.recognition.start();
      
      setIsRecording(true);
      setRecordingTime(0);
      setTranscription('正在录音...\n');
    } catch (err) {
      console.error('麦克风访问错误:', err);
      setTranscription('无法访问麦克风，请检查权限设置。');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      if (mediaRecorderRef.current.mediaRecorder) {
        mediaRecorderRef.current.mediaRecorder.stop();
        mediaRecorderRef.current.mediaRecorder.stream.getTracks().forEach(track => track.stop());
      }
      if (mediaRecorderRef.current.recognition) {
        mediaRecorderRef.current.recognition.stop();
      }
      setIsRecording(false);
    }
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else if (audioUrl && isAudioReady) {
      audio.currentTime = 0; // 从头开始播放
      audio.play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setIsAudioReady(false);
        });
    }
  };

  const handleExport = async (format) => {
    if (format === 'txt') {
      const element = document.createElement('a');
      const file = new Blob([transcription], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `转录文本_${new Date().toISOString().slice(0,10)}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } else if (format === 'docx') {
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: transcription
            })
          ]
        }]
      });

      const buffer = await Packer.toBlob(doc);
      const element = document.createElement('a');
      element.href = URL.createObjectURL(buffer);
      element.download = `转录文本_${new Date().toISOString().slice(0,10)}.docx`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  const saveDraft = () => {
    try {
      localStorage.setItem('transcription_draft', transcription);
      localStorage.setItem('draft_timestamp', new Date().toISOString());
      setIsDraftSaved(true);
      setTimeout(() => setIsDraftSaved(false), 2000);
    } catch (error) {
      console.error('保存草稿失败:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            智能语音转文字
          </h1>
          <p className="text-gray-600">
            专业的语音识别与文字转换工具
          </p>
        </header>

        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* 控制面板 */}
          <div className="bg-gray-50 p-6 border-b border-gray-200">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`${
                    isRecording 
                      ? 'bg-red-500 hover:bg-red-600' 
                      : 'bg-blue-500 hover:bg-blue-600'
                  } text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors`}
                >
                  {isRecording ? (
                    <>
                      <MicOff size={20} /> 停止录音
                    </>
                  ) : (
                    <>
                      <Mic size={20} /> 开始录音
                    </>
                  )}
                </button>
                <div className="text-gray-600 flex items-center gap-2">
                  <Volume2 size={20} />
                  <span className="font-mono">{formatTime(recordingTime)}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="bg-white border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isRecording}
                >
                  {Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => (
                    <option key={code} value={code}>{name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 转录区域 */}
          <div className="p-6">
            <textarea
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono"
              placeholder="转录的文字将在这里显示..."
              readOnly={isRecording}
            />
          </div>

          {/* 操作栏 */}
          <div className="bg-gray-50 p-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <button
                  onClick={togglePlayback}
                  disabled={!audioUrl || !isAudioReady}
                  className={`text-gray-600 hover:text-gray-800 p-2 rounded-lg hover:bg-gray-200 transition-colors ${(!audioUrl || !isAudioReady) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title={isPlaying ? "暂停" : "播放"}
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <span className="text-gray-600">回放</span>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleExport('txt')}
                  disabled={!transcription}
                  className={`flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors ${!transcription ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <FileText size={20} />
                  导出为TXT
                </button>
                <button
                  onClick={() => handleExport('docx')}
                  disabled={!transcription}
                  className={`flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors ${!transcription ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Download size={20} />
                  导出为DOCX
                </button>
                <button
                  onClick={saveDraft}
                  disabled={!transcription}
                  className={`flex items-center gap-2 px-4 py-2 ${isDraftSaved ? 'bg-green-500' : 'bg-blue-500'} text-white hover:bg-blue-600 rounded-lg transition-colors ${!transcription ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Save size={20} />
                  {isDraftSaved ? '已保存' : '保存草稿'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 功能特点 */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold mb-3">实时识别</h3>
            <p className="text-gray-600">
              先进的语音识别技术，自动过滤噪音，智能添加标点符号
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold mb-3">多语言支持</h3>
            <p className="text-gray-600">
              支持多种语言和口音，自动识别语言类型
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold mb-3">便捷导出</h3>
            <p className="text-gray-600">
              支持多种格式导出，包括TXT和DOCX文档格式
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;