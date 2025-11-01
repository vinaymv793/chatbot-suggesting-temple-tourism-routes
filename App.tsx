import React, { useState, useCallback, useContext } from 'react';
import { TempleRoute, ChatMessage } from './types';
import { getTempleRoutes, getDetailedExplanation, getSuggestedQuestion } from './services/geminiService';
import { SearchScreen } from './components/SearchScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { ChatScreen } from './components/ChatScreen';
import { LanguageProvider, LanguageContext } from './contexts/LanguageContext';
import { useTranslations } from './hooks/useTranslations';
import { LanguageSwitcher } from './components/LanguageSwitcher';

type Screen = 'SEARCH' | 'RESULTS' | 'CHAT';

function AppContent() {
  const [screen, setScreen] = useState<Screen>('SEARCH');
  const [templeRoutes, setTempleRoutes] = useState<TempleRoute[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<TempleRoute | null>(null);

  const langContext = useContext(LanguageContext);
  if (!langContext) throw new Error("App must be used within a LanguageProvider");
  const { language } = langContext;
  const t = useTranslations();

  const handleSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const routes = await getTempleRoutes(query, language);
      setTempleRoutes(routes);
      setScreen('RESULTS');
    } catch (e) {
      console.error(e);
      setError(t.errorRoutes);
    } finally {
      setIsLoading(false);
    }
  }, [language, t.errorRoutes]);

  const handleSelectRoute = useCallback(async (route: TempleRoute) => {
    setSelectedRoute(route);
    setScreen('CHAT');
    setIsLoading(true);
    setError(null);
    
    const initialBotMessage: ChatMessage = {
      role: 'model',
      text: `Let's talk about the ${route.name}. What would you like to know? I can tell you about its history, architecture, and significance.`,
      images: [route.image],
    };

    setChatHistory([initialBotMessage]);
    
    try {
        const prompt = `Give me a detailed, engaging explanation about the temple route: ${route.name}. Include its history, key temples, architecture, and what makes it special. Also suggest where to add images by using the format [IMAGE: description of a suitable image].`;
        const detailedExplanation = await getDetailedExplanation(prompt, [], language);
        
        const { text, images } = parseGeminiResponse(detailedExplanation);
        const detailedBotMessage: ChatMessage = {
            role: 'model',
            text: text,
            images: images,
        };
        setChatHistory([detailedBotMessage]);
    } catch (e) {
        console.error(e);
        setError(t.errorDetails);
    } finally {
        setIsLoading(false);
    }
  }, [language, t.errorDetails]);
  
  const parseGeminiResponse = (responseText: string): { text: string; images: string[] } => {
    const images: string[] = [];
    const text = responseText.replace(/\[IMAGE: (.*?)\]/g, (_, description) => {
      const imageUrl = `https://picsum.photos/seed/${encodeURIComponent(description.slice(0, 20))}/500/300`;
      images.push(imageUrl);
      return '';
    });
    return { text, images };
  };

  const handleSendMessage = useCallback(async (message: string) => {
    const userMessage: ChatMessage = { role: 'user', text: message };
    const newChatHistory = [...chatHistory, userMessage];
    setChatHistory(newChatHistory);
    setIsLoading(true);
    setError(null);

    try {
      const responseText = await getDetailedExplanation(message, newChatHistory.slice(0, -1), language);
      const { text, images } = parseGeminiResponse(responseText);
      const modelMessage: ChatMessage = { role: 'model', text: text, images: images };
      setChatHistory(prev => [...prev, modelMessage]);
    } catch (e) {
      console.error(e);
      setError(t.errorGeneric);
    } finally {
      setIsLoading(false);
    }
  }, [chatHistory, language, t.errorGeneric]);

  const handleSuggestQuestion = useCallback(async () => {
    if (!selectedRoute) return;
    setIsLoading(true);
    setError(null);
    try {
        const question = await getSuggestedQuestion(chatHistory, selectedRoute.name, language);
        await handleSendMessage(question);
    } catch (e) {
        console.error(e);
        setError(t.errorSuggestion);
        setIsLoading(false);
    }
  }, [chatHistory, selectedRoute, language, handleSendMessage, t.errorSuggestion]);

  const handleBackToResults = useCallback(() => {
    setScreen('RESULTS');
    setChatHistory([]);
    setSelectedRoute(null);
  }, []);
  
  const handleNewSearch = useCallback(() => {
    setScreen('SEARCH');
    setTempleRoutes([]);
    setChatHistory([]);
    setSelectedRoute(null);
  }, []);

  const renderScreen = () => {
    switch (screen) {
      case 'SEARCH':
        return <SearchScreen onSearch={handleSearch} isLoading={isLoading} error={error} />;
      case 'RESULTS':
        return <ResultsScreen routes={templeRoutes} onSelectRoute={handleSelectRoute} onNewSearch={handleNewSearch} />;
      case 'CHAT':
        return (
          selectedRoute && (
            <ChatScreen
              chatHistory={chatHistory}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              error={error}
              onBack={handleBackToResults}
              onSuggestQuestion={handleSuggestQuestion}
              topicName={selectedRoute.name}
            />
          )
        );
      default:
        return <SearchScreen onSearch={handleSearch} isLoading={isLoading} error={error} />;
    }
  };

  return (
    <>
      <LanguageSwitcher />
      <div className="flex items-center justify-center min-h-screen p-4">
        {renderScreen()}
      </div>
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}