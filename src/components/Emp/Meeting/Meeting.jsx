import React, { useState, useEffect } from 'react';
import axios from 'axios';

// API endpoint
const API = 'http://103.151.107.115:5000/meeting';

const VideoMeetingUI = () => {
  const [meetingId, setMeetingId] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [participants, setParticipants] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState("");
  const [mediaStatus, setMediaStatus] = useState({ video: true, audio: true, screen: false });
  const [isJoined, setIsJoined] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const createMeeting = async () => {
    if (!userEmail) {
      alert("Please enter your email first");
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await axios.post(`${API}/create`);
      setMeetingId(res.data.meetingId);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to create meeting:", error);
      setIsLoading(false);
    }
  };

  const joinMeeting = async () => {
    if (!meetingId || !userEmail) {
      alert("Please enter both your email and meeting ID");
      return;
    }
     
    console.log("Meeting ID:", meetingId);
    console.log("User Email:", userEmail);
    console.log("Attempting to call:", `${API}/join`);
    
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/join`, { 
        meetingId, 
        email: userEmail
      });
      console.log("Full response:", response);
      setIsJoined(true);
      fetchParticipants();
      fetchChatMessages();
      setIsLoading(false);
    } catch (error) {
      console.error("Error details:", {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        requestURL: error.config?.url
      });
      setIsLoading(false);
    }
  };
  
  const fetchParticipants = async () => {
    try {
      const res = await axios.get(`${API}/participants/${meetingId}`);
      setParticipants(res.data.participants || []); // Ensure participants is always an array
    } catch (error) {
      console.error("Failed to fetch participants:", error);
      setParticipants([]); // Set to empty array on error
    }
  };

  const fetchChatMessages = async () => {
    try {
      const res = await axios.get(`${API}/chat/${meetingId}`);
      setChatMessages(res.data.messages || []); // Ensure messages is always an array
    } catch (error) {
      console.error("Failed to fetch chat messages:", error);
      setChatMessages([]); // Set to empty array on error
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput) return;
    
    try {
      await axios.post(`${API}/chat/send`, { 
        meetingId, 
        email: userEmail, 
        message: chatInput 
      });
      setChatInput('');
      fetchChatMessages();
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendChatMessage();
    }
  };

  const toggleMedia = async (type) => {
    const updatedStatus = { ...mediaStatus, [type]: !mediaStatus[type] };
    setMediaStatus(updatedStatus);
    
    try {
      await axios.post(`${API}/media/toggle`, { 
        meetingId, 
        email: userEmail, 
        type, 
        value: updatedStatus[type] 
      });
    } catch (error) {
      console.error(`Failed to toggle ${type}:`, error);
    }
  };

  const leaveMeeting = async () => {
    try {
      await axios.post(`${API}/leave`, { meetingId, email: userEmail });
      setParticipants(participants.filter(p => p.employee?.email !== userEmail));
      setIsJoined(false);
      setMeetingId('');
    } catch (error) {
      console.error("Failed to leave meeting:", error);
    }
  };

  // Poll for participants and messages when joined
  useEffect(() => {
    if (isJoined) {
      const interval = setInterval(() => {
        fetchParticipants();
        fetchChatMessages();
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [isJoined, meetingId]); // Added meetingId to dependencies

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <svg className="w-8 h-8 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
              </svg>
              Connect
            </h1>
            {isJoined && (
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium flex items-center">
                <span className="w-2 h-2 bg-green-600 rounded-full mr-2"></span>
                Meeting Active
              </div>
            )}
          </div>
        </header>

        {!isJoined ? (
          <div className="bg-white shadow rounded-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold mb-6 text-gray-700">Join a Meeting</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Your Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="block w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <button 
                    onClick={createMeeting}
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-150 ease-in-out flex justify-center items-center"
                  >
                    {isLoading ? (
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      <span>Create New Meeting</span>
                    )}
                  </button>
                </div>
                
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <input
                      placeholder="Meeting ID"
                      className="block flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                      value={meetingId}
                      onChange={(e) => setMeetingId(e.target.value)}
                    />
                    <button 
                      onClick={joinMeeting}
                      disabled={isLoading}
                      className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition duration-150 ease-in-out"
                    >
                      Join
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Meeting Controls and Participants */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Meeting Controls</h2>
                <div className="space-y-3">
                  <button 
                    onClick={() => toggleMedia('video')} 
                    className={`flex items-center justify-center w-full px-4 py-3 rounded-lg font-medium ${mediaStatus.video ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                    </svg>
                    {mediaStatus.video ? 'Camera On' : 'Camera Off'}
                  </button>
                  
                  <button 
                    onClick={() => toggleMedia('audio')} 
                    className={`flex items-center justify-center w-full px-4 py-3 rounded-lg font-medium ${mediaStatus.audio ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                    </svg>
                    {mediaStatus.audio ? 'Microphone On' : 'Microphone Off'}
                  </button>
                  
                  <button 
                    onClick={() => toggleMedia('screen')} 
                    className={`flex items-center justify-center w-full px-4 py-3 rounded-lg font-medium ${mediaStatus.screen ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    {mediaStatus.screen ? 'Stop Sharing' : 'Share Screen'}
                  </button>
                </div>
              </div>
              
              <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-gray-700">Participants</h2>
                  <span className="bg-blue-100 text-blue-800 font-medium px-2.5 py-0.5 rounded-full text-sm">
                    {participants ? participants.length : 0}
                  </span>
                </div>
                <div className="divide-y divide-gray-100">
                  {participants && participants.length > 0 ? (
                    participants.map((p, index) => (
                      <div key={index} className="py-3 flex items-center">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mr-3">
                          {p.employee?.email?.charAt(0).toUpperCase() || '?'}
                        </div>
                        <span className="text-gray-700">{p.employee?.email || 'Unknown'}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm py-3">No participants yet</p>
                  )}
                </div>
              </div>
              
              <button 
                onClick={leaveMeeting} 
                className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-lg transition duration-150 ease-in-out"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
                Leave Meeting
              </button>
            </div>
            
            {/* Video Area */}
            <div className="lg:col-span-2">
              <div className="bg-gray-800 shadow rounded-lg p-6 mb-6 flex items-center justify-center h-64 md:h-96">
                {mediaStatus.video ? (
                  <div className="text-white text-center">
                    <svg className="w-16 h-16 mx-auto text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                    </svg>
                    <p className="mt-2 text-gray-400">Your video will appear here</p>
                  </div>
                ) : (
                  <div className="text-white text-center">
                    <svg className="w-16 h-16 mx-auto text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <p className="mt-2 text-gray-400">Video is turned off</p>
                  </div>
                )}
              </div>
              
              {/* Chat Area */}
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Chat</h2>
                <div className="h-64 overflow-y-auto p-4 mb-4 bg-gray-50 rounded-lg">
                  {chatMessages && chatMessages.length > 0 ? (
                    chatMessages.map((msg, index) => (
                      <div key={index} className={`mb-3 ${msg.email === userEmail ? 'text-right' : ''}`}>
                        <div className={`inline-block rounded-lg py-2 px-3 max-w-xs lg:max-w-md ${
                          msg.email === userEmail ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'
                        }`}>
                          {msg.email !== userEmail && (
                            <p className="text-xs font-medium mb-1">{msg.email}</p>
                          )}
                          <p>{msg.message}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-8">No messages yet</p>
                  )}
                </div>
                
                <div className="flex space-x-2">
                  <input
                    type="text"
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Type your message..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                  <button 
                    onClick={sendChatMessage} 
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-150 ease-in-out"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoMeetingUI;