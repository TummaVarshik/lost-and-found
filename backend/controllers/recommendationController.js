const User = require('../models/usermodel.js');
const LostItem = require('../models/lostitems.js');
const FoundItem = require('../models/founditems.js');
const { findSimilarItems, storeItem ,getItemByUserEmail} = require("../AI_RecommendationsConfiguration/pineConeSetup.js");
 async function recommendationControl (req, res){
    try {
      const userEmail = req.user.email;
  
      // ✅ Populate both lost & found items
      const user = await User.findOne({ email: userEmail })
        .populate("yourLostItems")
        .populate("yourFoundItems");
  
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
  
      let allMatches = [];
  
      // 🔴 PROCESS LOST ITEMS
      for (let lostItem of user.yourLostItems) {
        const item = {
          type: "lost",
          name: lostItem.name,
          color: lostItem.color,
          brand: lostItem.brand,
          serialnumber: lostItem.serialnumber,
          question: lostItem.question,
          description: lostItem.description,
          location: lostItem.location,
          useremail: userEmail,
        };
  
        const matches = await findSimilarItems(item);
  
        allMatches.push({
          originalItem: item,
          matches: matches,
        });
      }
  
      // 🔵 PROCESS FOUND ITEMS
      for (let foundItem of user.yourFoundItems) {
        const item = {
          type: "found",
          name: foundItem.name,
          color: foundItem.color,
          brand: foundItem.brand,
          serialnumber: foundItem.serialnumber,
          question: foundItem.question,
          description: foundItem.description,
          location: foundItem.location,
          useremail: userEmail,
        };
  
        const matches = await findSimilarItems(item);
  
        allMatches.push({
          originalItem: item,
          matches: matches,
        });
      }
  
      // ✅ SEND RESPONSE
      return res.status(200).json({
        success: true,
        data: allMatches,
      });
  
    } catch (error) {
      console.error("❌ Error in recommendations:", error);
      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  };
module.exports=recommendationControl;