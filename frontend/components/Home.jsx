import React, { useContext } from 'react'
import Navbar from '../homecomponents/Navbar'
import { usercontext } from '../src/Userprovider'
import Scrollbar from '../homecomponents/Scrollbar'
import { useLocation, useNavigate } from 'react-router-dom'
import Recommendations from "../homecomponents/Recommendations.jsx";
import { io } from "socket.io-client";
import { useEffect,useRef } from 'react'

const Home = () => {
   const socketRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const roomid = location?.state?.roomid || "";
  const { enable,myid } = useContext(usercontext);
  const [activeChat, setActiveChat] = React.useState(null);


  useEffect(() => {
    socketRef.current = io(import.meta.env.VITE_API_URL, {
      auth: {
        token: localStorage.getItem("token")
      },
      query: {
        userOnline: true,
        myid:myid
      }
    });
  
    socketRef.current.on("notification", (data) => {
      console.log("New notification:", data);
  
      setActiveChat({
        roomId: data.roomId,
        senderEmail: data.senderEmail
      });
    });
  
    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  

  const features = [
    {
      title: "Lost Something?",
      desc: "Browse the 'Found' list or post a request to notify others.",
      icon: "🔍",
      color: "from-blue-500/20"
    },
    {
      title: "Found an Item?",
      desc: "Post it here to help it find its way back to its owner.",
      icon: "🎁",
      color: "from-emerald-500/20"
    },
    {
      title: "Campus Safety",
      desc: "A dedicated space for the NIT Silchar community.",
      icon: "🏛️",
      color: "from-purple-500/20"
    }
  ];

  return (
    <div
      className={`overflow-x-hidden flex flex-col min-h-screen w-screen bg-[#012F49] text-white transition-all duration-300 
      ${enable ? 'backdrop-blur-md shadow-2xl' : ''}`}
    >
      <Navbar />
      <Scrollbar />

      <main className="flex flex-1 w-full mt-28 px-6 md:px-12 gap-10 items-start">
        
        {/* LEFT SIDE: Platform Overview & Hero Text */}
        <div className="hidden lg:flex flex-col w-[60%] space-y-8 py-4">
          <div className="space-y-4">
            <h1 className="text-5xl font-extrabold tracking-tight">
              Reuniting Campus <br />
              <span className="text-blue-400">Lost Essentials.</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-lg">
              The official Lost & Found hub for NIT Silchar. Report found items or track down your missing belongings in real-time.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((f, i) => (
              <div 
                key={i} 
                className={`p-6 rounded-2xl bg-gradient-to-br ${f.color} to-transparent border border-white/10 hover:border-white/20 transition-all cursor-default`}
              >
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Quick Stats (Optional Visual) */}
          <div className="flex gap-8 pt-4 border-t border-white/5">
            <div>
              <p className="text-2xl font-bold">500+</p>
              <p className="text-xs text-gray-500 uppercase">Items Recovered</p>
            </div>
            <div>
              <p className="text-2xl font-bold">24/7</p>
              <p className="text-xs text-gray-500 uppercase">Live Monitoring</p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Recommendations */}
        <div className="w-full lg:w-[40%] flex justify-center lg:justify-end">
          <Recommendations />
        </div>

      </main>

      {/* Floating Join Button */}
      {activeChat && (
  <div className="fixed bottom-10 left-10 z-[1000]">
    <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-4 shadow-2xl flex flex-col gap-2 animate-slideUp">
      
      <p className="text-sm text-gray-300">
        💬 <span className="font-bold text-white">{activeChat.senderEmail}</span> messaged you
      </p>

      <button
        className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-4 py-2 rounded-full text-sm"
        onClick={() => navigate(`/chat/${activeChat.roomId}`)}
      >
        Open Chat →
      </button>
    </div>
  </div>
)}
    </div>
  )
}

export default Home;