const contentStore = require("../utils/contentStore");

function getContent(req, res) {
  const content = contentStore.readContent();
  res.status(200).json({ success: true, content });
}

function putContent(req, res) {
  const { content } = req.body;
  if (!content || typeof content !== "object") {
    return res.status(400).json({
      success: false,
      message: "Request body must include a content object.",
    });
  }
  contentStore.writeContent(content);
  res.status(200).json({ success: true, message: "Content published.", content });
}

function resetPortfolioContent(req, res) {
  const content = contentStore.resetContent();
  res.status(200).json({ success: true, message: "Content reset to defaults.", content });
}

module.exports = { getContent, putContent, resetPortfolioContent };