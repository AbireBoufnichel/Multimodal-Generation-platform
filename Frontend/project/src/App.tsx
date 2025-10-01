import React, { useState } from 'react';
import ZenithSoftLOGO from "./assets/ZenithSoftLOGO.png";

import { 
  FileText, 
  Image, 
  Mic, 
  Speaker, 
  Upload, 
  Zap, 
  ArrowRight,
  Download,
  RefreshCw
} from 'lucide-react';

type ConversionType = 'text-to-image' | 'text-to-speech' | 'image-to-text' | 'speech-to-text' | 'image-to-speech' | 'speech-to-image';

interface ConversionCard {
  id: ConversionType;
  title: string;
  description: string;
  fromIcon: React.ReactNode;
  toIcon: React.ReactNode;
  gradient: string;
  inputType: 'text' | 'file' | 'audio';
  outputType: 'image' | 'text' | 'audio';
}

const conversions: ConversionCard[] = [
  {
    id: 'text-to-image',
    title: 'Generate an Image',
    description: 'Generate stunning images from your text descriptions',
    fromIcon: <FileText className="w-6 h-6" />,
    toIcon: <Image className="w-6 h-6" />,
    gradient: 'from-purple-500 to-pink-500',
    inputType: 'text',
    outputType: 'image'
  },
  {
    id: 'text-to-speech',
    title: 'Read Aloud',
    description: 'Convert your text into natural-sounding speech',
    fromIcon: <FileText className="w-6 h-6" />,
    toIcon: <Speaker className="w-6 h-6" />,
    gradient: 'from-blue-500 to-cyan-500',
    inputType: 'text',
    outputType: 'audio'
  },
  {
    id: 'image-to-text',
    title: 'Grab Context from an Image ',
    description: 'Extract and analyze text content from images',
    fromIcon: <Image className="w-6 h-6" />,
    toIcon: <FileText className="w-6 h-6" />,
    gradient: 'from-green-500 to-emerald-500',
    inputType: 'file',
    outputType: 'text'
  },
  {
    id: 'speech-to-text',
    title: 'Transcribe an Audio',
    description: 'Transcribe audio recordings into accurate text',
    fromIcon: <Mic className="w-6 h-6" />,
    toIcon: <FileText className="w-6 h-6" />,
    gradient: 'from-orange-500 to-red-500',
    inputType: 'audio',
    outputType: 'text'
  },
  {
    id: 'image-to-speech',
    title: 'Describe an Image',
    description: 'Convert image content into spoken narration',
    fromIcon: <Image className="w-6 h-6" />,
    toIcon: <Speaker className="w-6 h-6" />,
    gradient: 'from-indigo-500 to-purple-500',
    inputType: 'file',
    outputType: 'audio'
  },
  {
    id: 'speech-to-image',
    title: 'Create an Image from Audio',
    description: 'Generate images from spoken descriptions',
    fromIcon: <Mic className="w-6 h-6" />,
    toIcon: <Image className="w-6 h-6" />,
    gradient: 'from-teal-500 to-blue-500',
    inputType: 'audio',
    outputType: 'image'
  }
];

function App() {
  const [activeTab, setActiveTab] = useState<ConversionType>('text-to-speech');
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputText, setInputText] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null); 
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [transcription, setTranscription] = useState<string | null>(null);

  const activeConversion = conversions.find(c => c.id === activeTab)!;

  const handleProcess = async () => {
    setError(null);
    setAudioUrl(null);
    setGeneratedImage(null);
    // TEXT TO IMAGE
    if (activeTab === 'text-to-image') {
      if (!inputText.trim()) {
        setError('Please enter a description');
        return;
      }

      setIsProcessing(true);
      setError(null);

      try {
        const response = await fetch('http://localhost:8081/api/image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prompt: inputText }),
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const blob = await response.blob();
        const imageUrl = URL.createObjectURL(blob);
        setAudioUrl(imageUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to generate image');
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // TEXT TO SPEECH
    // TEXT TO SPEECH
if (activeTab === 'text-to-speech') {
  if (!inputText.trim()) {
    setError('Please enter some text');
    return;
  }

  setIsProcessing(true);
  setError(null);

  try {
    const encodedText = encodeURIComponent(inputText);
    const apiUrl = `http://localhost:8081/api/tts/speak?text=${encodedText}`;

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: { 'Accept': 'text/plain' }
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const fileName = await response.text(); 
    
    setAudioUrl(`/audio/${fileName}`);
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to generate speech');
  } finally {
    setIsProcessing(false);
  }
  return;
}

    // SPEECH TO TEXT
    if (activeTab === 'speech-to-text') {
      if (!uploadedFile) {
        setError('Please upload an audio file');
        return;
      }

      setIsProcessing(true);
      setError(null);

      try {
        const formData = new FormData();
        formData.append('file', uploadedFile);

        const response = await fetch('http://localhost:8081/api/stt/transcribe', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const text = await response.text();
        setTranscription(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to transcribe speech');
      } finally {
        setIsProcessing(false);
      }
      return;
    }
    // speech to image 
        if (activeTab === 'speech-to-image') {
      if (!uploadedFile) {
        setError('Please upload an audio file');
        return;
      }
      setIsProcessing(true);
      try {
        const formData = new FormData();
        formData.append('file', uploadedFile);

        const response = await fetch('http://localhost:8081/api/speech-to-image', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setGeneratedImage(url);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to process STI');
      } finally {
        setIsProcessing(false);
      }
      return;
    }
    // IMAGE TO TEXT
    if (activeTab === 'image-to-text') {
      if (!uploadedFile) {
        setError('Please upload an image file');
        return;
      }

      setIsProcessing(true);
      setError(null);

      try {
        const formData = new FormData();
        formData.append('file', uploadedFile);

        const response = await fetch('http://localhost:8081/api/caption', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const caption = await response.text();
        setTranscription(caption); 
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to extract text from image');
      } finally {
        setIsProcessing(false);
      }
      return;
    }
    // IMAGE TO SPEECH
if (activeTab === 'image-to-speech') {
  if (!uploadedFile) {
    setError('Please upload an image file');
    return;
  }

  setIsProcessing(true);
  setError(null);
  setAudioUrl(null);

  try {
    const formData = new FormData();
    formData.append('file', uploadedFile);

    const response = await fetch('http://localhost:8081/api/image-to-speech', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) throw new Error(`Server error: ${response.status}`);

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    setAudioUrl(url); 
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Failed to convert image to speech');
  } finally {
    setIsProcessing(false);
  }
  return;
}

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsProcessing(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setUploadedFile(e.dataTransfer.files[0]);
      setError(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleDownload = () => {
    if (audioUrl) {
      const link = document.createElement('a');
      link.href = audioUrl;
      link.download = activeTab === 'text-to-image' ? 'image.png' : 'speech.mp3';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <img src={ZenithSoftLOGO} alt="Platform Logo" className="h-24 w-auto my-4 mx-4" />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-blue-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                <Zap className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Multimodal
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent"> AI Platform</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Transform content across modalities with cutting-edge AI. Convert between text, images, and speech with unprecedented accuracy and quality.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* Conversion Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {conversions.map((conversion) => (
            <div
              key={conversion.id}
              onClick={() => {
                setActiveTab(conversion.id);
                setAudioUrl(null);
                setTranscription(null);
                setError(null);
              }}
              className={`relative p-6 bg-white rounded-2xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                activeTab === conversion.id ? 'ring-2 ring-purple-500 ring-offset-2' : ''
              }`}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${conversion.gradient} opacity-5 rounded-2xl`}></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-r ${conversion.gradient} rounded-xl shadow-md`}>
                    {conversion.fromIcon}
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                  <div className={`p-3 bg-gradient-to-r ${conversion.gradient} rounded-xl shadow-md`}>
                    {conversion.toIcon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{conversion.title}</h3>
                <p className="text-gray-600 text-sm">{conversion.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Active Conversion Interface */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className={`bg-gradient-to-r ${activeConversion.gradient} p-8 text-white`}>
            <div className="flex items-center gap-4 mb-4">
              {activeConversion.fromIcon}
              <ArrowRight className="w-6 h-6" />
              {activeConversion.toIcon}
            </div>
            <h2 className="text-3xl font-bold mb-2">{activeConversion.title}</h2>
            <p className="text-white/90">{activeConversion.description}</p>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Input</h3>
                
                {activeConversion.inputType === 'text' && (
                  <div>
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Enter your text here..."
                      className="w-full h-40 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    />
                  </div>
                )}

                {(activeConversion.inputType === 'file' || activeConversion.inputType === 'audio') && (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`relative h-40 border-2 border-dashed rounded-xl transition-colors ${
                      dragOver ? 'border-purple-500 bg-purple-50' : 'border-gray-300'
                    }`}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">
                          Drop your {activeConversion.inputType === 'audio' ? 'audio' : 'image'} file here or click to browse
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                          {activeConversion.inputType === 'audio' ? 'MP3, WAV, M4A' : 'JPG, PNG, GIF'}
                        </p>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept={activeConversion.inputType === 'audio' ? 'audio/*' : 'image/*'}
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                )}

                <button
                  onClick={handleProcess}
                  disabled={isProcessing}
                  className={`mt-4 w-full bg-gradient-to-r ${activeConversion.gradient} text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5" />
                      Generate
                    </>
                  )}
                </button>
              </div>

              {/* Output Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Output</h3>
                
                <div className="h-40 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-center p-4">
                  {isProcessing ? (
                    <div className="text-center">
                      <RefreshCw className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-2" />
                      <p className="text-gray-500">Processing your request...</p>
                    </div>
                  ) : activeTab === 'text-to-speech' && audioUrl ? (
                    <audio controls className="w-full">
                      <source src={audioUrl} type="audio/wav" />
                      Your browser does not support the audio element.
                    </audio>
                  ) : activeTab === 'text-to-image' && audioUrl ? (
                    <img src={audioUrl} alt="Generated" className="max-h-40 rounded-lg" />
                  ) : activeTab === 'speech-to-text' && transcription ? (
                    <p className="text-gray-700 whitespace-pre-wrap">{transcription}</p>
                  ) :(activeTab === 'text-to-image' || activeTab === 'speech-to-image') && generatedImage ?(
                    <img src={generatedImage} alt="Generated" className="max-h-40 rounded-lg" />
                  ): activeTab === 'image-to-text' && transcription ? (
                    <p className="text-gray-700 whitespace-pre-wrap">{transcription}</p>)
                  : activeTab === 'image-to-speech' && audioUrl ? (
                    <audio controls className="w-full">
                      <source src={audioUrl} type="audio/wav" />
                      Your browser does not support the audio element.
                    </audio>
                  ):(
                    <div className="text-center">
                      {activeConversion.outputType === 'image' && <Image className="w-8 h-8 text-gray-400 mx-auto mb-2" />}
                      {activeConversion.outputType === 'text' && <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />}
                      {activeConversion.outputType === 'audio' && <Speaker className="w-8 h-8 text-gray-400 mx-auto mb-2" />}
                      <p className="text-gray-500">Your generated content will appear here</p>
                    </div>
                  )}
                </div>

                {(activeTab === 'text-to-speech' || activeTab === 'text-to-image' || 
                  activeTab === 'image-to-speech'  || activeTab === 'speech-to-image' ) && (
                  <div className="mt-4 flex gap-2">
                    <button 
                      onClick={handleDownload}
                      disabled={!audioUrl}
                      className={`flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 ${
                        !audioUrl ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  </div>
                )}
              </div>
              </div>
              </div>
          </div>
        
                {/* Features Section */}
            <div className="mt-20 text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-12">Why Choose Our Platform?</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Lightning Fast</h3>
                  <p className="text-gray-600">Process your content in seconds with our optimized AI models and infrastructure.</p>
                </div>
                <div className="p-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Image className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">High Quality</h3>
                  <p className="text-gray-600">State-of-the-art models ensure the highest quality outputs for all conversions.</p>
                </div>
                <div className="p-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Easy to Use</h3>
                  <p className="text-gray-600">Intuitive interface designed for both beginners and professionals.</p>
                </div>
              </div>
            </div>
            
      </div>
    </div>
  );
}

export default App;
