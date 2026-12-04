const express = require("express");
const { getContent, putContent, resetPortfolioContent } = require("../controllers/contentController");
const { requireAdmin } = require("../middleware/requireAdmin");

const router = express.Router();

router.get("/", getContent);
router.put("/", requireAdmin, putContent);
router.post("/reset", requireAdmin, resetPortfolioContent);

module.exports = router;