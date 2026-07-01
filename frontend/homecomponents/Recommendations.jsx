import React, { useState, useEffect, useContext } from "react";
import axiosinstance from "../config/axios.js";
import { useNavigate } from "react-router-dom";
import { usercontext } from "../src/Userprovider";

const Recommendations = () => {
  const { attr, setAttr } = useContext(usercontext);
  const navigate = useNavigate();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axiosinstance.get("/user/recommendation");

      if (response.data.success) {
        const allMatches = response.data.data.flatMap((item) =>
          item.matches.map((match) => ({
            id: match.id,
            objectId: match.metadata.objectId || "N/A",
            title:
              match.pageContent.match(/Item Name:\s*(.*)/)?.[1] ||
              "Unknown Item",
            type: match.metadata.type,
            location:
              match.pageContent.match(/Location:\s*(.*)/)?.[1] ||
              "Unknown",
            originalItemName: item.originalItem.name,
          }))
        );

        setRecommendations(allMatches);
      }
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  return (
    <div className="w-full max-w-md h-[500px] bg-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-white/20 flex flex-col">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            Matches
          </h2>
          <p className="text-[10px] text-blue-400 uppercase font-medium">
            AI Insights
          </p>
        </div>

        <button
          onClick={loadRecommendations}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 px-4 py-1.5 rounded-full text-xs font-medium transition-all text-white"
        >
          {loading ? "..." : "Refresh"}
        </button>
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 
        [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

        {recommendations.length === 0 && !loading && (
          <div className="h-full flex flex-col items-center justify-center opacity-40 text-white">
            <p className="text-sm italic">No current matches</p>
          </div>
        )}

        {recommendations.map((match, index) => (
          <div
            key={`${match.objectId}-${index}`}
            className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all border border-white/5 group hover:border-blue-500/30"
          >
            <div className="flex justify-between items-start">
              <div className="truncate pr-2">
                <h3 className="font-semibold text-gray-100 group-hover:text-blue-400 transition-colors truncate">
                  {match.title}
                </h3>
                <p className="text-[9px] text-blue-300/60 mt-0.5 truncate italic">
                  Matched: {match.originalItemName}
                </p>
              </div>

              <span
                className={`text-[9px] shrink-0 uppercase px-2 py-0.5 rounded-md font-black tracking-tighter ${
                  match.type === "lost"
                    ? "bg-red-500/20 text-red-400"
                    : "bg-green-500/20 text-green-400"
                }`}
              >
                {match.type}
              </span>
            </div>

            <div className="flex items-center justify-between mt-3">
              <p className="text-[11px] text-gray-400 flex items-center gap-1">
                📍 {match.location}
              </p>

              <button
                className="text-[10px] text-blue-400 font-bold hover:text-blue-300 transition-colors"
                onClick={() => {
                  setAttr(
                    match.type === "lost" ? "lostitem" : "founditem"
                  );
                  navigate(`/project/${match.objectId}`);
                }}
              >
                DETAILS →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;